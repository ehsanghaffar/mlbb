"use server";

import { createClient } from "redis";
import { parseBotPost } from "./parse-bot.actions";
import {
  HeroTiersResponse,
  HeroTier,
  HeroTierRole,
  HeroTierTier,
  Lane,
  MLBBHomeData,
  SingleHero,
  SingleHeroStatistic,
  Speciality,
  TimeframeName,
  TopHeroesByRate,
  TopTierHero,
} from "../../types/mlbb.io";
import { CACHE_ENABLED } from "../config";
import { fetchOwnHomeData, fetchOwnHeroTierData, fetchOwnHeroByName } from "./own-api.actions";
import {
  logCacheHit,
  logCacheMiss,
  logCacheError,
  logStaleFallback,
  logCacheRefresh,
} from "../utils";

/* =========================
   Redis setup (singleton)
   ========================= */

const redis = createClient({ url: process.env.REDIS_URL });
let redisReady = false;
let redisConnectPromise: Promise<void> | null = null;

async function getRedis() {
  if (!redisReady) {
    if (!redisConnectPromise) {
      redisConnectPromise = redis.connect().then(() => {
        redisReady = true;
        redisConnectPromise = null;
      }).catch((error) => {
        redisConnectPromise = null;
        throw error;
      });
    }
    await redisConnectPromise;
  }
  return redis;
}

/* =========================
   Cache configuration
   ========================= */

// Use longer TTLs to stay below Parse.bot rate limits and serve more traffic
const TTL_HOME_SECONDS = 60 * 60 * 6; // 6 hours
const TTL_HERO_TIER_SECONDS = 60 * 60 * 6; // 6 hours
const TTL_SINGLE_HERO_SECONDS = 60 * 60 * 12; // 12 hours

interface FetchOptions {
  forceRefresh?: boolean;
  allowStale?: boolean;
}

/**
 * Refresh timestamp key suffix for tracking when cache was last refreshed
 */
const REFRESH_TIMESTAMP_SUFFIX = ":refresh-timestamp";

/**
 * Get the last refresh timestamp for a cache key
 * Returns undefined if no refresh timestamp has been set
 */
export async function getLastRefreshTime(cacheKey: string): Promise<number | undefined> {
  const redisClient = await getRedis();
  const timestamp = await redisClient.get(`${cacheKey}${REFRESH_TIMESTAMP_SUFFIX}`);
  return timestamp ? Number.parseInt(timestamp, 10) : undefined;
}

/**
 * Set the refresh timestamp for a cache key
 * Called whenever cache is updated to track refresh operations
 */
export async function setRefreshTime(cacheKey: string, timestamp: number = Date.now()): Promise<void> {
  const redisClient = await getRedis();
  // Store timestamp indefinitely (no TTL) so we can track when it was last refreshed
  await redisClient.set(`${cacheKey}${REFRESH_TIMESTAMP_SUFFIX}`, timestamp.toString());
}

/**
 * Get cache age in seconds
 * Returns 0 if no refresh timestamp exists (cache age unknown)
 */
export async function getCacheAge(cacheKey: string): Promise<number> {
  const lastRefresh = await getLastRefreshTime(cacheKey);
  if (!lastRefresh) return 0;
  return Math.floor((Date.now() - lastRefresh) / 1000);
}

/**
 * Enhanced cache-first fetch with stale fallback
 *
 * Behavior:
 * 1. If cache exists and no forceRefresh, return it immediately
 * 2. If cache miss, fetch from API and store result
 * 3. If API fails and allowStale=true, serve old cached data
 * 4. If API fails and allowStale=false (or no stale data), throw error
 *
 * @param key - Cache key
 * @param ttlSeconds - Time-to-live in seconds (legacy TTL, keep for backward compatibility)
 * @param fetcher - Function to fetch fresh data from API
 * @param options - { forceRefresh?: boolean, allowStale?: boolean }
 * @returns Cached or fresh data
 * @throws Error if fetch fails and no stale data available
 */
async function fetchWithRedisCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
  options: FetchOptions = {}
): Promise<T> {
  if (!CACHE_ENABLED) {
    // If caching is disabled, always fetch fresh
    return fetcher();
  }

  const redisClient = await getRedis();
  const { forceRefresh = false, allowStale = true } = options;

  // Step 1: Try to get from cache if not forcing refresh
  if (!forceRefresh) {
    try {
      const cached = await redisClient.get(key);
      const cachedString =
        typeof cached === "string"
          ? cached
          : cached &&
              typeof (cached as { toString: (encoding?: string) => string }).toString === "function"
            ? (cached as { toString: (encoding?: string) => string }).toString("utf8")
            : null;

      if (cachedString) {
        const age = await getCacheAge(key);
        logCacheHit(key, { ageSeconds: age });
        return JSON.parse(cachedString) as T;
      }
    } catch (cacheReadError) {
      logCacheError(key, cacheReadError instanceof Error ? cacheReadError : String(cacheReadError), {
        operation: "read",
      });
      // Continue to fetch if cache read fails
    }
  }

  // Step 2: Cache miss or forceRefresh - fetch from API
  logCacheMiss(key);

  try {
    const data = await fetcher();

    // Step 3: Store in cache and update refresh timestamp
    try {
      await redisClient.set(key, JSON.stringify(data), {
        EX: ttlSeconds,
      });
      await setRefreshTime(key);
      logCacheRefresh(key, "api-fetch");
    } catch (cacheWriteError) {
      logCacheError(key, cacheWriteError instanceof Error ? cacheWriteError : String(cacheWriteError), {
        operation: "write",
      });
      // Don't throw - still return the data even if cache write failed
    }

    return data;
  } catch (fetchError) {
    // Step 4: API fetch failed - try stale fallback
    if (allowStale) {
      try {
        const staleData = await redisClient.get(key);
        const staleString =
          typeof staleData === "string"
            ? staleData
            : staleData &&
                typeof (staleData as { toString: (encoding?: string) => string }).toString === "function"
              ? (staleData as { toString: (encoding?: string) => string }).toString("utf8")
              : null;

        if (staleString) {
          const age = await getCacheAge(key);
          logStaleFallback(key, age, { fallbackReason: "api-fetch-failed" });
          return JSON.parse(staleString) as T;
        }
      } catch (staleReadError) {
        logCacheError(key, staleReadError instanceof Error ? staleReadError : String(staleReadError), {
          operation: "stale-fallback-read",
        });
        // Fall through to throw original error
      }
    }

    // Step 5: No stale data available or stale fallback disabled - throw error
    logCacheError(
      key,
      fetchError instanceof Error ? fetchError : String(fetchError),
      { fallbackAvailable: false }
    );
    throw fetchError;
  }
}

export async function clearRedisCache(key: string) {
  const redisClient = await getRedis();
  await redisClient.del(key);
}

/* =========================
   Internal response shapes
   ========================= */

interface ParseHeroTierListResponse {
  status: string;
  data: {
    heroes: Array<{
      hero_id: number;
      hero_name: string;
      img_src: string;
      role: string[];
      lane: string[];
      speciality: string[];
      tier: string;
      score: number;
    }>;
    lastUpdated: string;
  };
}

interface ParseHeroStatisticsItem {
  hero_id: number;
  hero_name: string;
  img_src: string;
  pick_rate: number;
  win_rate: number;
  ban_rate: number;
  rank_name: string;
  rank_id: number;
  timeframe_name: string;
  timeframe_id: number;
  created_at: string;
}

interface ParseHeroOverviewResponse {
  status: string;
  data: {
    id: number;
    hero_name: string;
    channel_id: number;
    img_src: string;
    role: string[];
    lane: string[];
    speciality: string[];
    tier: string;
    previous_tier: string;
    score: number;
    statistics: Array<ParseHeroStatisticsItem>;
    counters: Array<Record<string, unknown>>;
    weakAgainst: Array<Record<string, unknown>>;
    synergies: Array<Record<string, unknown>>;
    skills: Array<{
      skill_key: string;
      name: string;
      type: string;
      description: string;
      image_path: string;
      scaling: unknown;
      effects: unknown;
    }>;
  };
}

function isHeroTierRole(role: string): role is HeroTierRole {
  return Object.values(HeroTierRole).includes(role as HeroTierRole);
}

function isLane(lane: string): lane is Lane {
  return Object.values(Lane).includes(lane as Lane);
}

function isSpeciality(value: string): value is Speciality {
  return Object.values(Speciality).includes(value as Speciality);
}

function isHeroTierTier(value: string): value is HeroTierTier {
  return Object.values(HeroTierTier).includes(value as HeroTierTier);
}

function parseHeroTier(hero: ParseHeroTierListResponse["data"]["heroes"][number]): HeroTier {
  return {
    hero_id: hero.hero_id,
    hero_name: hero.hero_name,
    img_src: hero.img_src,
    role: hero.role.filter(isHeroTierRole),
    lane: hero.lane.filter(isLane),
    speciality: hero.speciality.filter(isSpeciality),
    tier: isHeroTierTier(hero.tier) ? hero.tier : HeroTierTier.C,
    score: hero.score,
  };
}

function mapTopTierHero(hero: ParseHeroTierListResponse["data"]["heroes"][number]): TopTierHero {
  return {
    id: hero.hero_id,
    hero_name: hero.hero_name,
    img_src: hero.img_src,
    tier: hero.tier,
    score: hero.score,
  };
}

function toTopHeroesByRate(item: ParseHeroStatisticsItem): TopHeroesByRate {
  return {
    id: item.hero_id,
    hero_name: item.hero_name,
    img_src: item.img_src,
    pick_rate: item.pick_rate,
    win_rate: item.win_rate,
  };
}

function mapSingleHeroSkill(skill: ParseHeroOverviewResponse["data"]["skills"][number]) {
  return {
    skill_key: skill.skill_key,
    skill_name: skill.name,
    skill_type: skill.type,
    skill_description: skill.description,
    skill_image_path: skill.image_path,
    skill_scaling: skill.scaling as unknown as SingleHero["data"]["skills"][number]["skill_scaling"],
    skill_effects: skill.effects,
  };
}

/* =========================
   Server actions
   ========================= */

async function fetchMLBBHomeDataFromParse(): Promise<MLBBHomeData> {
  const [tierListResponse, statisticsResponse] = await Promise.all([
    parseBotPost<ParseHeroTierListResponse>("get_hero_tier_list", {}),
    parseBotPost<{ status: string; data: ParseHeroStatisticsItem[] }>(
      "get_hero_statistics",
      { rank_id: 1, timeframe_id: 1 }
    ),
  ]);

  if (tierListResponse.status !== "success" || statisticsResponse.status !== "success") {
    throw new Error("Failed to fetch MLBB home data from Parse API");
  }

  const statisticsData = Array.isArray(statisticsResponse.data)
    ? statisticsResponse.data
    : [];

  if (!Array.isArray(statisticsResponse.data)) {
    console.warn("Unexpected statistics payload from Parse MLBB API:", statisticsResponse.data);
  }

  const sortedByPick = statisticsData
    .slice()
    .sort((a, b) => (b.pick_rate ?? 0) - (a.pick_rate ?? 0))
    .slice(0, 5)
    .map(toTopHeroesByRate);

  const sortedByWin = statisticsData
    .slice()
    .sort((a, b) => (b.win_rate ?? 0) - (a.win_rate ?? 0))
    .slice(0, 5)
    .map(toTopHeroesByRate);

  const heroTierList = Array.isArray(tierListResponse.data?.heroes)
    ? tierListResponse.data.heroes
    : [];

  if (!Array.isArray(tierListResponse.data?.heroes)) {
    console.warn("Unexpected tier list payload from Parse MLBB API:", tierListResponse.data);
  }

  return {
    success: true,
    message: "Fetched from Parse MLBB API",
    data: {
      topHeroesByPickRate: sortedByPick,
      topHeroesByWinRate: sortedByWin,
      topItems: [],
      latestPosts: [],
      topTierHeroes: heroTierList.map(mapTopTierHero),
      currentMetaHeroes: [],
    },
  };
}

export const fetchMLBBHomeData = async (): Promise<MLBBHomeData> => {
  try {
    return await fetchWithRedisCache("mlbb:home", TTL_HOME_SECONDS, fetchMLBBHomeDataFromParse);
  } catch (e) {
    // If API and cache both fail, fallback to our own database seeded data
    try {
      const own = await fetchOwnHomeData();
      // attempt to prime cache with DB data for future requests
      try {
        const redisClient = await getRedis();
        await redisClient.set("mlbb:home", JSON.stringify(own), { EX: TTL_HOME_SECONDS });
        await setRefreshTime("mlbb:home");
      } catch {}
      return own;
    } catch (dbErr) {
      throw e;
    }
  }
};

export const refreshMLBBHomeData = async (): Promise<MLBBHomeData> => {
  try {
    return await fetchWithRedisCache("mlbb:home", TTL_HOME_SECONDS, fetchMLBBHomeDataFromParse, {
      forceRefresh: true,
    });
  } catch (e) {
    const own = await fetchOwnHomeData();
    try {
      const redisClient = await getRedis();
      await redisClient.set("mlbb:home", JSON.stringify(own), { EX: TTL_HOME_SECONDS });
      await setRefreshTime("mlbb:home");
    } catch {}
    return own;
  }
};

async function fetchMLBBHeroTierDataFromParse(): Promise<HeroTiersResponse> {
  const tierListResponse = await parseBotPost<ParseHeroTierListResponse>("get_hero_tier_list", {});

  if (tierListResponse.status !== "success") {
    throw new Error("Failed to fetch MLBB hero tier data from Parse API");
  }

  const heroList = Array.isArray(tierListResponse.data?.heroes) ? tierListResponse.data.heroes : [];
  if (!Array.isArray(tierListResponse.data?.heroes)) {
    console.warn("Unexpected hero tier payload from Parse MLBB API:", tierListResponse.data);
  }

  return {
    success: true,
    message: "Fetched from Parse MLBB API",
    data: {
      heroes: heroList.map(parseHeroTier),
      lastUpdated: tierListResponse.data.lastUpdated,
    },
  };
}

export const fetchMLBBHeroTierData = async (): Promise<HeroTiersResponse> => {
  try {
    return await fetchWithRedisCache("mlbb:hero-tiers", TTL_HERO_TIER_SECONDS, fetchMLBBHeroTierDataFromParse);
  } catch (e) {
    try {
      const own = await fetchOwnHeroTierData();
      try {
        const redisClient = await getRedis();
        await redisClient.set("mlbb:hero-tiers", JSON.stringify(own), { EX: TTL_HERO_TIER_SECONDS });
        await setRefreshTime("mlbb:hero-tiers");
      } catch {}
      return own;
    } catch (dbErr) {
      throw e;
    }
  }
};

export const refreshMLBBHeroTierData = async (): Promise<HeroTiersResponse> => {
  try {
    return await fetchWithRedisCache("mlbb:hero-tiers", TTL_HERO_TIER_SECONDS, fetchMLBBHeroTierDataFromParse, {
      forceRefresh: true,
    });
  } catch (e) {
    const own = await fetchOwnHeroTierData();
    try {
      const redisClient = await getRedis();
      await redisClient.set("mlbb:hero-tiers", JSON.stringify(own), { EX: TTL_HERO_TIER_SECONDS });
      await setRefreshTime("mlbb:hero-tiers");
    } catch {}
    return own;
  }
};

async function fetchSingleHeroFromParse(hero: string): Promise<SingleHero> {
  const heroResponse = await parseBotPost<ParseHeroOverviewResponse>("get_hero_overview", {
    hero_name: hero,
  });

  if (heroResponse.status !== "success") {
    throw new Error("Failed to fetch MLBB hero data from Parse API");
  }

  return {
    success: true,
    message: "Fetched from Parse MLBB API",
    data: {
      ...heroResponse.data,
      lane: heroResponse.data.lane.filter(isLane),
      statistics: heroResponse.data.statistics.map((item) => ({
        hero_id: item.hero_id,
        pick_rate: item.pick_rate,
        win_rate: item.win_rate,
        ban_rate: item.ban_rate,
        rank_name: item.rank_name,
        rank_id: item.rank_id,
        timeframe_name: item.timeframe_name as TimeframeName,
        timeframe_id: item.timeframe_id,
        created_at: item.created_at,
      })) as unknown as SingleHeroStatistic[],
      counters: heroResponse.data.counters as unknown as SingleHero["data"]["counters"],
      weakAgainst: heroResponse.data.weakAgainst as unknown as SingleHero["data"]["weakAgainst"],
      synergies: heroResponse.data.synergies as unknown as SingleHero["data"]["synergies"],
      skills: heroResponse.data.skills.map(mapSingleHeroSkill),
    },
  } as SingleHero;
}

export const fetchSingleHeroFromMLBBIO = async (
  hero: string
): Promise<SingleHero> => {
  try {
    return await fetchWithRedisCache<SingleHero>(
      `mlbb:hero:${hero.toLowerCase()}`,
      TTL_SINGLE_HERO_SECONDS,
      () => fetchSingleHeroFromParse(hero)
    );
  } catch (e) {
    // fallback to DB record
    try {
      const own = await fetchOwnHeroByName(hero);
      try {
        const redisClient = await getRedis();
        await redisClient.set(`mlbb:hero:${hero.toLowerCase()}`, JSON.stringify(own), { EX: TTL_SINGLE_HERO_SECONDS });
        await setRefreshTime(`mlbb:hero:${hero.toLowerCase()}`);
      } catch {}
      return own as SingleHero;
    } catch (dbErr) {
      throw e;
    }
  }
};

export const refreshSingleHeroFromMLBBIO = async (
  hero: string
): Promise<SingleHero> => {
  try {
    return await fetchWithRedisCache<SingleHero>(
      `mlbb:hero:${hero.toLowerCase()}`,
      TTL_SINGLE_HERO_SECONDS,
      () => fetchSingleHeroFromParse(hero),
      { forceRefresh: true }
    );
  } catch (e) {
    const own = await fetchOwnHeroByName(hero);
    try {
      const redisClient = await getRedis();
      await redisClient.set(`mlbb:hero:${hero.toLowerCase()}`, JSON.stringify(own), { EX: TTL_SINGLE_HERO_SECONDS });
      await setRefreshTime(`mlbb:hero:${hero.toLowerCase()}`);
    } catch {}
    return own as SingleHero;
  }
};

/* =========================
   Batch fetching (cache warming)
   ========================= */

/**
 * Fetch multiple heroes in parallel for efficient cache warming
 *
 * This function:
 * 1. Fetches each hero in parallel (up to 5 concurrent requests to avoid rate limiting)
 * 2. Caches each hero individually
 * 3. Returns results along with any errors that occurred
 *
 * @param heroes - Array of hero names to fetch
 * @returns Promise resolving to array of { hero, data, error? }
 */
export const fetchHeroesBatch = async (heroes: string[]) => {
  const batchSize = 5; // Limit concurrent requests to avoid rate limiting
  const results: Array<{
    hero: string;
    data?: SingleHero;
    error?: string;
  }> = [];

  // Process heroes in batches to avoid overwhelming the API
  for (let i = 0; i < heroes.length; i += batchSize) {
    const batch = heroes.slice(i, i + batchSize);

    // Fetch batch in parallel
    const batchResults = await Promise.allSettled(
      batch.map((hero) =>
        fetchSingleHeroFromMLBBIO(hero).then((data) => ({
          hero: hero.toLowerCase(),
          data,
          error: undefined,
        }))
      )
    );

    // Process results
    for (const result of batchResults) {
      if (result.status === "fulfilled") {
        results.push(result.value);
      } else {
        const heroName = batch[batchResults.indexOf(result)];
        results.push({
          hero: heroName?.toLowerCase() || "unknown",
          error: result.reason instanceof Error ? result.reason.message : String(result.reason),
        });
      }
    }
  }

  return results;
};

/**
 * Refresh multiple heroes in cache
 * Useful for cache warming during scheduled refresh jobs
 *
 * @param heroes - Array of hero names to refresh
 * @returns Promise resolving to refresh results
 */
export const refreshHeroesBatch = async (heroes: string[]) => {
  const batchSize = 5;
  const results: Array<{
    hero: string;
    data?: SingleHero;
    error?: string;
  }> = [];

  for (let i = 0; i < heroes.length; i += batchSize) {
    const batch = heroes.slice(i, i + batchSize);

    const batchResults = await Promise.allSettled(
      batch.map((hero) =>
        refreshSingleHeroFromMLBBIO(hero).then((data) => ({
          hero: hero.toLowerCase(),
          data,
          error: undefined,
        }))
      )
    );

    for (const result of batchResults) {
      if (result.status === "fulfilled") {
        results.push(result.value);
      } else {
        const heroName = batch[batchResults.indexOf(result)];
        results.push({
          hero: heroName?.toLowerCase() || "unknown",
          error: result.reason instanceof Error ? result.reason.message : String(result.reason),
        });
      }
    }
  }

  return results;
};
