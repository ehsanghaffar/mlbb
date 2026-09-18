"use server";

import {prisma} from "../client.ts";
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
  ExtraSkill,
  HeroGuide,
  HeroRank,
  RelatedHero,
  DiscussionPost,
  Emblem,
  CounterPickHero,
} from "@mlbb/shared/types/mlbb-data";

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

function formatAttributeLabel(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeEmblemAttributes(value: unknown): Emblem["attributes"] {
  if (!value || typeof value !== "object") return [];

  const attributes: Emblem["attributes"] = [];
  const append = (label: string, item: unknown) => {
    if (item === null || item === undefined) return;
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
      attributes.push({ label: formatAttributeLabel(label), value: String(item) });
      return;
    }
    if (Array.isArray(item)) {
      item.forEach((entry, index) => append(`${label} ${index + 1}`, entry));
      return;
    }
    if (typeof item === "object") {
      Object.entries(item).forEach(([key, entry]) => append(label ? `${label}: ${key}` : key, entry));
    }
  };

  Object.entries(value).forEach(([key, item]) => append(key, item));
  return attributes.slice(0, 12);
}

function toHeroTier(hero: {
  id: number;
  hero_name: string;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
  tier: string;
  previous_tier?: string | null;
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
    previous_tier: hero.previous_tier ?? null,
    score: hero.score,
  };
}

export async function fetchOwnHomeData(): Promise<MLBBHomeData> {
  const heroes = await prisma.hero.findMany({
    orderBy: { score: "desc" },
    take: 6,
    select: {
      id: true,
      hero_name: true,
      img_src: true,
      tier: true,
      score: true,
    },
  });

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
      latestPosts: [],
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
      previous_tier: true,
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

export async function fetchOwnCounterPickData(): Promise<CounterPickHero[]> {
  const heroes = await prisma.hero.findMany({
    orderBy: { hero_name: "asc" },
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
        orderBy: { weighted_score: "desc" },
        select: {
          related_hero_id: true,
          hero_name: true,
          img_src: true,
          role: true,
          lane: true,
          speciality: true,
          weighted_score: true,
          tier: true,
        },
      },
    },
  });

  return heroes.map((hero) => ({
    id: hero.id,
    hero_name: hero.hero_name,
    img_src: hero.img_src,
    role: parseJsonArray(hero.role),
    lane: parseLaneArray(hero.lane),
    tier: hero.tier,
    score: hero.score,
    counters: hero.relations.map((relation): SingleHeroCounter => ({
      id: relation.related_hero_id,
      hero_name: relation.hero_name,
      img_src: relation.img_src,
      role: parseJsonArray(relation.role),
      lane: parseLaneArray(relation.lane),
      speciality: parseJsonArray(relation.speciality),
      weighted_score: relation.weighted_score,
      tier: relation.tier,
    })),
  }));
}

export async function fetchOwnHeroByName(hero: string): Promise<SingleHero> {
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
      extra_skills: true,
      ranks: true,
      discussion_posts: true,
      related_heroes: true,
      guides: { include: { builds: true } },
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
      statistics: record.statistics.map((stat) => ({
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
        .filter((relation) => relation.type === "counters")
        .map((relation): SingleHeroCounter => ({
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
        .filter((relation) => relation.type === "weak_against")
        .map((relation): SingleHeroCounter => ({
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
        .filter((relation) => relation.type === "synergies")
        .map((relation): SingleHeroCounter => ({
          id: relation.related_hero_id,
          hero_name: relation.hero_name,
          img_src: relation.img_src,
          role: parseJsonArray(relation.role),
          lane: parseLaneArray(relation.lane),
          speciality: parseJsonArray(relation.speciality),
          weighted_score: relation.weighted_score,
          tier: relation.tier,
        })),
      skills: record.skills.map((skill): SingleHeroSkill => ({
        skill_key: skill.skill_key,
        skill_name: skill.skill_name,
        skill_type: skill.skill_type ?? "",
        skill_description: skill.skill_description,
        skill_image_path: skill.skill_image_path,
        skill_scaling: skill.skill_scaling as SkillScaling | null,
        skill_effects: skill.skill_effects,
        image_url: skill.image_url,
        cooldown: skill.cooldown,
        cost: skill.cost,
        fandom_type: skill.fandom_type,
        fandom_name: skill.fandom_name,
      })),
      extraSkills: record.extra_skills.map((skill): ExtraSkill => ({
        skill_key: skill.skill_key,
        source_skill_key: skill.source_skill_key,
        skill_name: skill.skill_name,
        skill_type: skill.skill_type,
        skill_description: skill.skill_description,
        cooldown: skill.cooldown,
        cost: skill.cost,
        skill_scaling: skill.skill_scaling,
        skill_effects: skill.skill_effects,
      })),
      ranks: record.ranks.map((rank): HeroRank => ({ id: rank.id, name: rank.name })),
      discussionPosts: record.discussion_posts.map((post): DiscussionPost => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        views_count: post.views_count,
        created_at: post.created_at,
        author: post.author,
      })),
      relatedHeroes: record.related_heroes.map((related): RelatedHero => ({
        id: related.related_hero_id,
        hero_name: related.hero_name,
        img_src: related.img_src,
        role: related.role,
        primary_role: related.primary_role,
        tier: related.tier,
        score: related.score,
      })),
      guides: record.guides.map((guide): HeroGuide => ({
        id: guide.id,
        title: guide.title,
        slug: guide.slug,
        description: guide.description,
        gameplayStrategy: guide.gameplay_strategy,
        upvotes: guide.upvotes,
        downvotes: guide.downvotes,
        createdAt: guide.created_at,
        updatedAt: guide.updated_at,
        author: guide.author,
        builds: guide.builds.map((build) => ({
          id: build.id,
          title: build.title,
          battleSpell: build.battle_spell,
          emblem: build.emblem,
        })),
      })),
      primary_role: record.primary_role,
      ban_rate: record.ban_rate,
      contested: record.contested,
      lore: record.lore,
      region: record.region,
      releaseDate: record.release_date,
      priceGold: record.price_gold,
      priceDiamond: record.price_diamond,
      damageType: record.damage_type,
      basicAttackType: record.basic_attack_type,
      skillResource: record.skill_resource,
      baseStats: record.base_stats,
      ratings: record.ratings,
      statsLevel15: record.stats_level_15,
      statsGrowth: record.stats_growth,
      tierScore: record.tier_score,
      tierBanRate: record.tier_ban_rate,
      insight: record.insight,
      statisticsUpdatedAt: record.statistics_updated_at,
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

export async function fetchOwnEmblems(): Promise<{
  success: boolean;
  message: string;
  data: Emblem[];
}> {
  const emblems = await prisma.emblem.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      img_src: true,
      attributes: true,
    },
  });

  return {
    success: true,
    message: "Fetched from own API",
    data: emblems.map((emblem) => ({
      id: emblem.id,
      name: emblem.name || `Emblem ${emblem.id}`,
      imgSrc: emblem.img_src || null,
      attributes: normalizeEmblemAttributes(emblem.attributes),
    })),
  };
}

// Patch release and metadata functions
export async function fetchLatestPatchRelease() {
  const release = await prisma.patchRelease.findFirst({
    orderBy: { captured_at: "desc" },
    include: { patch_changes: true },
  });

  if (!release) return null;

  return {
    id: release.id,
    label: release.label,
    version: release.version,
    source: release.source,
    source_url: release.source_url,
    published_at: release.published_at,
    captured_at: release.captured_at,
    notes: release.notes,
    patch_changes: release.patch_changes,
  };
}

export async function fetchPatchReleaseByLabel(label: string) {
  const release = await prisma.patchRelease.findUnique({
    where: { label },
    include: { patch_changes: true },
  });

  if (!release) return null;

  return {
    id: release.id,
    label: release.label,
    version: release.version,
    source: release.source,
    source_url: release.source_url,
    published_at: release.published_at,
    captured_at: release.captured_at,
    notes: release.notes,
    patch_changes: release.patch_changes,
  };
}

export async function fetchPatchChangesByHero(heroName: string) {
  const changes = await prisma.patchChange.findMany({
    where: {
      subject_type: "hero",
      subject_identifier: heroName,
    },
    include: { patch_release: true },
    orderBy: { created_at: "desc" },
  });

  return changes;
}
