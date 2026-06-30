"use server";

/**
 * Simplified, production-ready translation service for Next.js
 * - Uses KV (Upstash / Vercel KV) for cross-instance caching
 * - In-memory deduplication for concurrent requests
 * - Batch translation
 * - Rate-limit safe via concurrency + backoff
 */

import { createClient } from "redis";

/* =========================
   Configuration
   ========================= */

// Node Redis client (Vercel recommended for Node runtime)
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

const RAPID_API_KEY = process.env.RAPID_API_KEY;
const TRANSLATE_URL = "https://deep-translate1.p.rapidapi.com/language/translate/v2";
const SOURCE_LANG = "en";
const TARGET_LANG = "fa";

// Redis TTL: 30 days
const CACHE_TTL_SECONDS = 60 * 60 * 24 * 30;

// Hardcoded fast-path translations
const STATIC_TRANSLATIONS: Record<string, string> = {
  passive: "منفعل",
  active: "فعال",
  ultimate: "جادوی نهایی",
  skill: "مهارت",
};

/* =========================
   In-flight deduplication
   ========================= */

const inFlight = new Map<string, Promise<string>>();

/* =========================
   Utilities
   ========================= */

const normalize = (s: string) => s.trim().toLowerCase();

function assertConfig() {
  if (!RAPID_API_KEY) {
    throw new Error("RAPID_API_KEY is not configured");
  }
}

async function sleep(ms: number) {
  return new Promise(res => setTimeout(res, ms));
}

/* =========================
   Rate-limit safe fetch
   ========================= */

async function fetchWithRetry(
  body: unknown,
  retries = 3,
  backoffMs = 500
): Promise<string[]> {
  assertConfig();

  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(TRANSLATE_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-RapidAPI-Key": RAPID_API_KEY!,
        "X-RapidAPI-Host": "deep-translate1.p.rapidapi.com",
      },
      body: JSON.stringify(body),
    });

    if (res.status === 429 && attempt < retries) {
      await sleep(backoffMs * (attempt + 1));
      continue;
    }

    if (!res.ok) {
      throw new Error(`Translate API failed: ${res.status}`);
    }

    const json = await res.json();
    const texts = json?.data?.translations?.translatedText;

    if (!Array.isArray(texts)) {
      throw new Error("Unexpected translation response format");
    }

    return texts;
  }

  throw new Error("Translation failed after retries");
}

/* =========================
   Core batch translation
   ========================= */

export async function translateBatch(texts: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const unique = Array.from(new Set(texts.filter(Boolean)));

  // 1. Static translations
  for (const t of unique) {
    const key = normalize(t);
    if (STATIC_TRANSLATIONS[key]) {
      result[t] = STATIC_TRANSLATIONS[key];
    }
  }

  // 2. KV cache lookup
  const missing: string[] = [];
  for (const t of unique) {
    if (result[t]) continue;

    const cached = await (await getRedis()).get(`tr:${TARGET_LANG}:${t}`);
    if (cached) {
      result[t] = cached;
    } else {
      missing.push(t);
    }
  }

  if (missing.length === 0) return result;

  // 3. In-flight deduplication
  const toRequest: string[] = [];
  const pending: Promise<void>[] = [];

  for (const t of missing) {
    if (inFlight.has(t)) {
      pending.push(
        inFlight.get(t)!.then(v => {
          result[t] = v;
        })
      );
    } else {
      toRequest.push(t);
    }
  }

  // 4. Batch API request
  if (toRequest.length > 0) {
    const requestPromise = (async () => {
      const translations = await fetchWithRetry({
        q: toRequest,
        source: SOURCE_LANG,
        target: TARGET_LANG,
      });

      return toRequest.reduce<Record<string, string>>((acc, t, i) => {
        acc[t] = translations[i] ?? t;
        return acc;
      }, {});
    })();

    for (const t of toRequest) {
      const p = requestPromise.then(map => map[t]);
      inFlight.set(t, p);

      pending.push(
        p.then(async translated => {
          result[t] = translated;
          await (await getRedis()).set(`tr:${TARGET_LANG}:${t}`, translated, {
            EX: CACHE_TTL_SECONDS,
          });
          inFlight.delete(t);
        }).catch(() => {
          result[t] = t;
          inFlight.delete(t);
        })
      );
    }
  }

  await Promise.all(pending);
  return result;
}

/* =========================
   Convenience helpers
   ========================= */

export async function translateToFarsi(text: string): Promise<string> {
  if (!text) return text;
  const map = await translateBatch([text]);
  return map[text] ?? text;
}

export async function translateSkillData(skill: {
  skill_name: string;
  skill_type: string;
  skill_description: string;
}) {
  const texts = [skill.skill_name, skill.skill_type, skill.skill_description];
  const map = await translateBatch(texts);

  return {
    translated_name: map[skill.skill_name] ?? skill.skill_name,
    translated_type: map[skill.skill_type] ?? skill.skill_type,
    translated_description: map[skill.skill_description] ?? skill.skill_description,
  };
}
