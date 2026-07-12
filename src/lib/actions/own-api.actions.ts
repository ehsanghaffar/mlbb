"use server";

import {
  HeroTier,
  HeroTiersResponse,
  Lane,
  MLBBHomeData,
  SingleHero,
  SingleHeroCounter,
  SingleHeroSkill,
  SkillScaling,
  TimeframeName,
} from "../../types/mlbb.io";

type HeroStatisticRecord = {
  hero_id: number;
  pick_rate: number;
  win_rate: number;
  ban_rate: number;
  rank_name: string;
  rank_id: number;
  timeframe_name: string;
  timeframe_id: number;
  created_at: Date;
};

type HeroRelationRecord = {
  type?: string;
  related_hero_id: number;
  hero_name: string;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
  weighted_score: number;
  tier: string;
};

type HeroSkillRecord = {
  skill_key: string;
  skill_name: string;
  skill_type: string | null;
  skill_description: string;
  skill_image_path: string;
  skill_scaling: unknown;
  skill_effects: unknown;
};

type HeroRecord = {
  id: number;
  hero_name: string;
  channel_id: number;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
  tier: string;
  previous_tier: string | null;
  score: number;
  statistics: HeroStatisticRecord[];
  relations: HeroRelationRecord[];
  skills: HeroSkillRecord[];
};

type PrismaClientLike = {
  hero: {
    findMany: (args?: unknown) => Promise<HeroRecord[]>;
    findFirst: (args?: unknown) => Promise<HeroRecord | null>;
  };
};

let prismaClient: PrismaClientLike | null = null;

async function getPrismaClient(): Promise<PrismaClientLike> {
  if (prismaClient) {
    return prismaClient;
  }

  try {
    const prismaModule = (await import("@prisma/client")) as unknown;
    const prismaClientFactory = (prismaModule as {
      PrismaClient?: new () => PrismaClientLike;
      default?: { PrismaClient?: new () => PrismaClientLike };
    }).PrismaClient ?? (prismaModule as { default?: { PrismaClient?: new () => PrismaClientLike } }).default?.PrismaClient;

    if (!prismaClientFactory) {
      throw new Error("PrismaClient constructor was not found in the Prisma client module.");
    }

    prismaClient = new prismaClientFactory();
    return prismaClient;
  } catch (error) {
    throw new Error(
      `Prisma client is unavailable. Make sure the database client is generated. ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

function parseJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function parseLaneArray(value: unknown): Lane[] {
  return parseJsonArray(value).map((lane) => lane as Lane);
}

function toHeroTier(hero: {
  id: number;
  hero_name: string;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
  tier: string;
  score: number;
}): HeroTier {
  return {
    hero_id: hero.id,
    hero_name: hero.hero_name,
    img_src: hero.img_src,
    role: parseJsonArray(hero.role) as HeroTier["role"],
    lane: parseLaneArray(hero.lane),
    speciality: parseJsonArray(hero.speciality) as HeroTier["speciality"],
    tier: hero.tier as HeroTier["tier"],
    score: hero.score,
  };
}

export async function fetchOwnHomeData(): Promise<MLBBHomeData> {
  const prisma = await getPrismaClient();
  const [heroes, latestPosts] = await Promise.all([
    prisma.hero.findMany({
      orderBy: { score: "desc" },
      take: 6,
      select: {
        id: true,
        hero_name: true,
        img_src: true,
        tier: true,
        score: true,
      },
    }),
    Promise.resolve([]),
  ]);

  return {
    success: true,
    message: "Fetched from own API",
    data: {
      topHeroesByPickRate: heroes.map((hero) => ({
        id: hero.id,
        hero_name: hero.hero_name,
        img_src: hero.img_src,
        pick_rate: 0,
        win_rate: 0,
      })),
      topHeroesByWinRate: heroes.map((hero) => ({
        id: hero.id,
        hero_name: hero.hero_name,
        img_src: hero.img_src,
        pick_rate: 0,
        win_rate: 0,
      })),
      topItems: [],
      latestPosts,
      topTierHeroes: heroes.map((hero) => ({
        id: hero.id,
        hero_name: hero.hero_name,
        img_src: hero.img_src,
        tier: hero.tier,
        score: hero.score,
      })),
      currentMetaHeroes: heroes.map((hero) => ({
        hero_name: hero.hero_name,
        img_src: hero.img_src,
      })),
    },
  };
}

export async function fetchOwnHeroTierData(): Promise<HeroTiersResponse> {
  const prisma = await getPrismaClient();
  const heroes = await prisma.hero.findMany({
    orderBy: { score: "desc" },
    select: {
      id: true,
      hero_name: true,
      img_src: true,
      role: true,
      lane: true,
      speciality: true,
      tier: true,
      score: true,
    },
  });

  return {
    success: true,
    message: "Fetched from own API",
    data: {
      heroes: heroes.map(toHeroTier),
      lastUpdated: new Date().toISOString(),
    },
  };
}

export async function fetchOwnHeroByName(hero: string): Promise<SingleHero> {
  const prisma = await getPrismaClient();
  const heroName = hero.trim().toLowerCase();
  const record = await prisma.hero.findFirst({
    where: {
      hero_name: {
        equals: heroName,
        mode: "insensitive",
      },
    },
    include: {
      statistics: true,
      relations: true,
      skills: true,
    },
  });

  if (!record) {
    throw new Error("Hero not found");
  }

  return {
    success: true,
    message: "Fetched from own API",
    data: {
      id: record.id,
      hero_name: record.hero_name,
      channel_id: record.channel_id,
      img_src: record.img_src,
      role: parseJsonArray(record.role),
      lane: parseLaneArray(record.lane),
      speciality: parseJsonArray(record.speciality),
      tier: record.tier,
      previous_tier: record.previous_tier ?? record.tier,
      score: record.score,
      statistics: record.statistics.map((stat: HeroStatisticRecord) => ({
        hero_id: stat.hero_id,
        pick_rate: stat.pick_rate,
        win_rate: stat.win_rate,
        ban_rate: stat.ban_rate,
        rank_name: stat.rank_name,
        rank_id: stat.rank_id,
        timeframe_name: stat.timeframe_name as TimeframeName,
        timeframe_id: stat.timeframe_id,
        created_at: stat.created_at,
      })),
      counters: record.relations
        .filter((relation: HeroRelationRecord) => relation.type === "counters")
        .map((relation: HeroRelationRecord): SingleHeroCounter => ({
          id: relation.related_hero_id,
          hero_name: relation.hero_name,
          img_src: relation.img_src,
          role: parseJsonArray(relation.role),
          lane: parseLaneArray(relation.lane),
          speciality: parseJsonArray(relation.speciality),
          weighted_score: relation.weighted_score,
          tier: relation.tier,
        })),
      weakAgainst: record.relations
        .filter((relation: HeroRelationRecord) => relation.type === "weak_against")
        .map((relation: HeroRelationRecord): SingleHeroCounter => ({
          id: relation.related_hero_id,
          hero_name: relation.hero_name,
          img_src: relation.img_src,
          role: parseJsonArray(relation.role),
          lane: parseLaneArray(relation.lane),
          speciality: parseJsonArray(relation.speciality),
          weighted_score: relation.weighted_score,
          tier: relation.tier,
        })),
      synergies: record.relations
        .filter((relation: HeroRelationRecord) => relation.type === "synergies")
        .map((relation: HeroRelationRecord): SingleHeroCounter => ({
          id: relation.related_hero_id,
          hero_name: relation.hero_name,
          img_src: relation.img_src,
          role: parseJsonArray(relation.role),
          lane: parseLaneArray(relation.lane),
          speciality: parseJsonArray(relation.speciality),
          weighted_score: relation.weighted_score,
          tier: relation.tier,
        })),
      skills: record.skills.map((skill: HeroSkillRecord): SingleHeroSkill => ({
        skill_key: skill.skill_key,
        skill_name: skill.skill_name,
        skill_type: skill.skill_type ?? "",
        skill_description: skill.skill_description,
        skill_image_path: skill.skill_image_path,
        skill_scaling: skill.skill_scaling as SkillScaling | null,
        skill_effects: null,
      })),
    },
  };
}

export async function fetchOwnHeroesBatch(heroes: string[]): Promise<{
  success: boolean;
  data: { heroes: Array<unknown>; count: number };
}> {
  const results = await Promise.all(heroes.map(async (hero) => {
    try {
      return await fetchOwnHeroByName(hero);
    } catch {
      return null;
    }
  }));

  return {
    success: true,
    data: {
      heroes: results.filter(Boolean),
      count: results.filter(Boolean).length,
    },
  };
}
