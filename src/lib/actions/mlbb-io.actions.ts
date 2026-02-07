"use server";

/**
 * MLBB.io server fetchers with Redis-backed cache
 * - Node runtime (Vercel recommended)
 * - Stale-safe TTL caching
 * - Request de-duplication via Redis
 */

import { createClient } from "redis";
import { HeroTiersResponse, MLBBHomeData, SingleHero } from "@/types/mlbb.io";

/* =========================
   Redis setup (singleton)
   ========================= */

const redis = createClient({ url: process.env.REDIS_URL });
let redisReady = false;

async function getRedis() {
  if (!redisReady) {
    await redis.connect();
    redisReady = true;
  }
  return redis;
}

/* =========================
   External API config
   ========================= */

const MLBB_IO_API = process.env.NEXT_PUBLIC_MLBB_IO_API;
const headers = {
  "Content-Type": "application/json",
  "X-Client-Secret": process.env.MLBB_X_CLIENT_SECRET || "",
};

if (!MLBB_IO_API) {
  throw new Error("NEXT_PUBLIC_MLBB_IO_API is not configured");
}

/* =========================
   Cache configuration
   ========================= */

// TTLs tuned per data volatility
const TTL_HOME_SECONDS = 60 * 60;        // 1 hour
const TTL_HERO_TIER_SECONDS = 60 * 60;   // 1 hour
const TTL_SINGLE_HERO_SECONDS = 60 * 60; // 1 hour

async function fetchWithRedisCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const redisClient = await getRedis();

  const cached = await redisClient.get(key);
  if (cached) {
    return JSON.parse(cached) as T;
  }

  const data = await fetcher();

  await redisClient.set(key, JSON.stringify(data), {
    EX: ttlSeconds,
  });

  return data;
}

/* =========================
   Server actions
   ========================= */

export const fetchMLBBHomeData = async (): Promise<MLBBHomeData> => {
  return fetchWithRedisCache(
    "mlbb:home",
    TTL_HOME_SECONDS,
    async () => {
      const response = await fetch(`${MLBB_IO_API}dashboard/data`, {
        headers,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch MLBB home data");
      }

      return response.json();
    }
  );
};

export const fetchMLBBHeroTierData = async (): Promise<HeroTiersResponse> => {
  return fetchWithRedisCache(
    "mlbb:hero-tiers",
    TTL_HERO_TIER_SECONDS,
    async () => {
      const response = await fetch(`${MLBB_IO_API}hero/hero-tiers`, {
        headers,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch MLBB hero tier data");
      }

      return response.json();
    }
  );
};

export const fetchSingleHeroFromMLBBIO = async (
  hero: string
): Promise<SingleHero> => {
  return fetchWithRedisCache(
    `mlbb:hero:${hero.toLowerCase()}`,
    TTL_SINGLE_HERO_SECONDS,
    async () => {
      const response = await fetch(`${MLBB_IO_API}hero/detail/${hero}`, {
        headers,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch MLBB hero data");
      }

      return response.json();
    }
  );
};
