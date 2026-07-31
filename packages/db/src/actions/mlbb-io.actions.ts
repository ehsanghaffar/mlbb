"use server";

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
} from "@mlbb/shared/types/mlbb.io";
import { fetchOwnHomeData, fetchOwnHeroTierData, fetchOwnHeroByName } from "./own-api.actions";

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
  return fetchOwnHomeData();
};

export const refreshMLBBHomeData = async (): Promise<MLBBHomeData> => {
  try {
    return await fetchMLBBHomeDataFromParse();
  } catch (e) {
    return fetchOwnHomeData();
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
  return fetchOwnHeroTierData();
};

export const refreshMLBBHeroTierData = async (): Promise<HeroTiersResponse> => {
  try {
    return await fetchMLBBHeroTierDataFromParse();
  } catch (e) {
    return fetchOwnHeroTierData();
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
  return fetchOwnHeroByName(hero) as Promise<SingleHero>;
};

export const refreshSingleHeroFromMLBBIO = async (
  hero: string
): Promise<SingleHero> => {
  try {
    return await fetchSingleHeroFromParse(hero);
  } catch (e) {
    return fetchOwnHeroByName(hero) as Promise<SingleHero>;
  }
};

/* =========================
   Batch fetching
   ========================= */

export const fetchHeroesBatch = async (heroes: string[]) => {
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
        fetchSingleHeroFromMLBBIO(hero).then((data) => ({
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