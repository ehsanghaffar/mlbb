import type { Prisma } from "../../generated/client/client.ts";
import { prisma, withDatabaseErrors } from "../client.ts";
import type {
  HeroBatchQueryResult,
  HeroCounterOptionRecord,
  HeroDetailRecord,
  HeroListQuery,
  HeroMatchupQuery,
  HeroMatchupRecord,
  HeroSummaryRecord,
} from "./types.ts";

export type {
  HeroBatchQueryResult,
  HeroCounterOptionRecord,
  HeroDetailRecord,
  HeroListQuery,
  HeroListSort,
  HeroMatchupQuery,
  HeroMatchupRecord,
  HeroMatchupSort,
  HeroRelationType,
  HeroSummaryRecord,
  IdCursor,
} from "./types.ts";

export const HERO_LIST_DEFAULT_LIMIT = 50;
export const HERO_LIST_MAX_LIMIT = 200;
export const HERO_BATCH_MAX_NAMES = 50;
export const HERO_RELATION_MAX_LIMIT = 100;

const heroSummarySelect = {
  id: true,
  hero_name: true,
  img_src: true,
  role: true,
  lane: true,
  speciality: true,
  tier: true,
  previous_tier: true,
  score: true,
};

const heroMatchupSelect = {
  id: true,
  related_hero_id: true,
  hero_name: true,
  img_src: true,
  role: true,
  lane: true,
  speciality: true,
  weighted_score: true,
  tier: true,
};

const heroDetailSelect = {
  id: true,
  hero_name: true,
  channel_id: true,
  img_src: true,
  role: true,
  lane: true,
  speciality: true,
  tier: true,
  previous_tier: true,
  score: true,
  primary_role: true,
  ban_rate: true,
  contested: true,
  lore: true,
  region: true,
  release_date: true,
  price_gold: true,
  price_diamond: true,
  damage_type: true,
  basic_attack_type: true,
  skill_resource: true,
  base_stats: true,
  ratings: true,
  stats_level_15: true,
  stats_growth: true,
  tier_score: true,
  tier_ban_rate: true,
  insight: true,
  statistics_updated_at: true,
  statistics: {
    select: {
      id: true,
      hero_id: true,
      pick_rate: true,
      win_rate: true,
      ban_rate: true,
      rank_name: true,
      rank_id: true,
      timeframe_name: true,
      timeframe_id: true,
      created_at: true,
    },
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    take: HERO_RELATION_MAX_LIMIT,
  },
  relations: {
    select: {
      id: true,
      hero_id: true,
      related_hero_id: true,
      type: true,
      hero_name: true,
      img_src: true,
      role: true,
      lane: true,
      speciality: true,
      weighted_score: true,
      tier: true,
    },
    orderBy: [
      { weighted_score: "desc" },
      { hero_name: "asc" },
      { related_hero_id: "asc" },
    ],
    take: HERO_RELATION_MAX_LIMIT * 2,
  },
  skills: {
    select: {
      skill_key: true,
      skill_name: true,
      skill_type: true,
      skill_description: true,
      skill_image_path: true,
      skill_scaling: true,
      skill_effects: true,
      image_url: true,
      cooldown: true,
      cost: true,
      fandom_type: true,
      fandom_name: true,
    },
    orderBy: { id: "asc" },
    take: 20,
  },
  extra_skills: {
    select: {
      skill_key: true,
      source_skill_key: true,
      skill_name: true,
      skill_type: true,
      skill_description: true,
      cooldown: true,
      cost: true,
      skill_scaling: true,
      skill_effects: true,
    },
    orderBy: [{ skill_name: "asc" }, { id: "asc" }],
    take: HERO_RELATION_MAX_LIMIT,
  },
  ranks: {
    select: { id: true, name: true },
    orderBy: { id: "asc" },
    take: 20,
  },
  discussion_posts: {
    select: {
      id: true,
      title: true,
      slug: true,
      views_count: true,
      created_at: true,
      author: true,
    },
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    take: 20,
  },
  related_heroes: {
    select: {
      id: true,
      related_hero_id: true,
      hero_name: true,
      img_src: true,
      role: true,
      primary_role: true,
      tier: true,
      score: true,
    },
    orderBy: [{ score: "desc" }, { related_hero_id: "asc" }],
    take: HERO_RELATION_MAX_LIMIT,
  },
  guides: {
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      gameplay_strategy: true,
      upvotes: true,
      downvotes: true,
      created_at: true,
      updated_at: true,
      author: true,
      builds: {
        select: {
          id: true,
          title: true,
          battle_spell: true,
          emblem: true,
        },
        orderBy: { id: "asc" },
        take: 20,
      },
    },
    orderBy: [{ updated_at: "desc" }, { id: "desc" }],
    take: 20,
  },
} satisfies Prisma.HeroSelect;

function normalizeLimit(
  value: number | undefined,
  fallback: number,
  maximum: number,
): number {
  if (value === undefined) return fallback;
  return Math.min(Math.max(Math.trunc(value), 1), maximum);
}

function normalizeHeroNames(names: string[], maximum: number): string[] {
  return [
    ...new Set(
      names
        .map((name) => name.trim().toLowerCase())
        .filter((name) => name.length > 0),
    ),
  ].slice(0, maximum);
}

export async function listHeroes(
  input: HeroListQuery = {},
): Promise<HeroSummaryRecord[]> {
  const search = input.search?.trim();
  const filters = [
    ...(search
      ? [
          {
            hero_name: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ]
      : []),
    ...(input.roles?.length
      ? [
          {
            OR: input.roles.map((role) => ({
              role: { array_contains: [role] },
            })),
          },
        ]
      : []),
    ...(input.lanes?.length
      ? [
          {
            OR: input.lanes.map((lane) => ({
              lane: { array_contains: [lane] },
            })),
          },
        ]
      : []),
    ...(input.tiers?.length ? [{ tier: { in: input.tiers } }] : []),
  ];
  const where = filters.length > 0 ? { AND: filters } : undefined;
  const orderBy =
    input.sort === "score_asc"
      ? [
          { score: "asc" as const },
          { hero_name: "asc" as const },
          { id: "asc" as const },
        ]
      : input.sort === "name_asc"
        ? [{ hero_name: "asc" as const }, { id: "asc" as const }]
        : input.sort === "name_desc"
          ? [{ hero_name: "desc" as const }, { id: "desc" as const }]
          : [
              { score: "desc" as const },
              { hero_name: "asc" as const },
              { id: "asc" as const },
            ];

  return withDatabaseErrors(() =>
    prisma.hero.findMany({
      where,
      select: heroSummarySelect,
      orderBy,
      take: normalizeLimit(
        input.limit,
        HERO_LIST_DEFAULT_LIMIT,
        HERO_LIST_MAX_LIMIT,
      ),
      ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
    }),
  );
}

export async function findHeroByName(
  heroName: string,
): Promise<HeroDetailRecord | null> {
  const normalizedName = heroName.trim().toLowerCase();
  if (!normalizedName) return null;

  return withDatabaseErrors(() =>
    prisma.hero.findFirst({
      where: {
        hero_name: {
          equals: normalizedName,
          mode: "insensitive",
        },
      },
      select: heroDetailSelect,
    }),
  );
}

export async function findHeroesByNames(
  names: string[],
): Promise<HeroBatchQueryResult> {
  const normalizedNames = normalizeHeroNames(names, HERO_BATCH_MAX_NAMES);
  if (normalizedNames.length === 0) {
    return { records: [], missingNames: [] };
  }

  const records = await withDatabaseErrors(() =>
    prisma.hero.findMany({
      where: {
        hero_name: {
          in: normalizedNames,
          mode: "insensitive",
        },
      },
      select: heroDetailSelect,
      orderBy: { hero_name: "asc" },
    }),
  );
  const foundNames = new Set(
    records.map((record) => record.hero_name.trim().toLowerCase()),
  );

  return {
    records,
    missingNames: normalizedNames.filter((name) => !foundNames.has(name)),
  };
}

export async function findHeroMatchups(
  input: HeroMatchupQuery,
): Promise<HeroMatchupRecord[]> {
  const orderBy =
    input.sort === "score_asc"
      ? [
          { weighted_score: "asc" as const },
          { hero_name: "asc" as const },
          { id: "asc" as const },
        ]
      : input.sort === "name_asc"
        ? [{ hero_name: "asc" as const }, { id: "asc" as const }]
        : input.sort === "name_desc"
          ? [{ hero_name: "desc" as const }, { id: "desc" as const }]
          : [
              { weighted_score: "desc" as const },
              { hero_name: "asc" as const },
              { id: "asc" as const },
            ];

  return withDatabaseErrors(() =>
    prisma.relation.findMany({
      where: {
        hero: {
          hero_name: {
            equals: input.heroName.trim(),
            mode: "insensitive",
          },
        },
        type: input.relationType,
      },
      select: heroMatchupSelect,
      orderBy,
      take: normalizeLimit(input.limit, 50, HERO_RELATION_MAX_LIMIT),
      ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
    }),
  );
}

export async function findCounterOptions(
  limit = HERO_LIST_MAX_LIMIT,
): Promise<HeroCounterOptionRecord[]> {
  const heroes = await withDatabaseErrors(() =>
    prisma.hero.findMany({
      orderBy: [{ hero_name: "asc" }, { id: "asc" }],
      take: normalizeLimit(limit, HERO_LIST_MAX_LIMIT, HERO_LIST_MAX_LIMIT),
      select: {
        id: true,
        hero_name: true,
        img_src: true,
        role: true,
        lane: true,
        tier: true,
        score: true,
        relations: {
          where: { type: "weak_against" },
          select: heroMatchupSelect,
          orderBy: [
            { weighted_score: "desc" },
            { hero_name: "asc" },
            { id: "asc" },
          ],
          take: HERO_RELATION_MAX_LIMIT,
        },
      },
    }),
  );

  return heroes.map(({ relations, ...hero }) => ({
    ...hero,
    counters: relations,
  }));
}
