import type {
  CounterOptionDto,
  HeroBatchResultDto,
  HeroDetailDto,
  HeroExtraSkillDto,
  HeroGuideDto,
  HeroLane,
  HeroRelationDto,
  HeroRelationType,
  HeroRole,
  HeroSkillDto,
  HeroSkillScalingDto,
  HeroSpeciality,
  HeroSummaryDto,
  HeroTier,
} from "../../contracts/heroes.ts";
import {
  heroLaneSchema,
  heroRoleSchema,
  heroSpecialitySchema,
  heroTierSchema,
} from "../../contracts/heroes.ts";
import type {
  HeroCounterOptionRecord,
  HeroDetailRecord,
  HeroMatchupRecord,
  HeroSummaryRecord,
} from "@mlbb/db/queries/heroes";
import type { HeroRelationRecord } from "@mlbb/db/queries/types";
import { toIsoDateString, toRequiredIsoDateString } from "./date.ts";
import { mapJsonStringArray, toReadJsonValue } from "./json.ts";

export function mapHeroSummary(record: HeroSummaryRecord): HeroSummaryDto {
  return {
    hero_id: record.id,
    hero_name: record.hero_name,
    img_src: record.img_src,
    role: mapRoles(record.role),
    lane: mapLanes(record.lane),
    speciality: mapSpecialities(record.speciality),
    tier: mapTier(record.tier),
    previous_tier: record.previous_tier ? mapTier(record.previous_tier) : null,
    score: record.score,
  };
}

export function mapHeroDetail(record: HeroDetailRecord): HeroDetailDto {
  const relations = record.relations.map((relation) =>
    mapHeroRelation(relation, relation.type),
  );

  return {
    id: record.id,
    hero_name: record.hero_name,
    channel_id: record.channel_id,
    img_src: record.img_src,
    role: mapRoles(record.role),
    lane: mapLanes(record.lane),
    speciality: mapSpecialities(record.speciality),
    tier: mapTier(record.tier),
    previous_tier: mapTier(record.previous_tier ?? record.tier),
    score: record.score,
    statistics: record.statistics.map((statistic) => ({
      hero_id: statistic.hero_id,
      pick_rate: statistic.pick_rate,
      win_rate: statistic.win_rate,
      ban_rate: statistic.ban_rate,
      rank_name: statistic.rank_name,
      rank_id: statistic.rank_id,
      timeframe_name: statistic.timeframe_name,
      timeframe_id: statistic.timeframe_id,
      created_at: toRequiredIsoDateString(statistic.created_at),
    })),
    counters: relations.filter((relation) => relation.type === "counters"),
    weakAgainst: relations.filter(
      (relation) => relation.type === "weak_against",
    ),
    synergies: relations.filter((relation) => relation.type === "synergies"),
    skills: record.skills.map(mapHeroSkill),
    extraSkills: record.extra_skills.map(mapHeroExtraSkill),
    ranks: record.ranks.map((rank) => ({ id: rank.id, name: rank.name })),
    discussionPosts: record.discussion_posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      views_count: post.views_count,
      created_at: toRequiredIsoDateString(post.created_at),
      author: post.author,
    })),
    relatedHeroes: record.related_heroes.map((related) => ({
      id: related.related_hero_id,
      hero_name: related.hero_name,
      img_src: related.img_src,
      role: related.role,
      primary_role: related.primary_role,
      tier: mapTier(related.tier),
      score: related.score,
    })),
    guides: record.guides.map(mapHeroGuide),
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
    baseStats: toReadJsonValue(record.base_stats),
    ratings: toReadJsonValue(record.ratings),
    statsLevel15: toReadJsonValue(record.stats_level_15),
    statsGrowth: toReadJsonValue(record.stats_growth),
    tierScore: record.tier_score,
    tierBanRate: record.tier_ban_rate,
    insight: toReadJsonValue(record.insight),
    statisticsUpdatedAt: toIsoDateString(record.statistics_updated_at),
  };
}

export function mapCounterOption(
  record: HeroCounterOptionRecord,
): CounterOptionDto {
  return {
    id: record.id,
    hero_name: record.hero_name,
    img_src: record.img_src,
    role: mapRoles(record.role),
    lane: mapLanes(record.lane),
    tier: mapTier(record.tier),
    score: record.score,
    counters: record.counters.map((counter) =>
      mapMatchup(counter, "weak_against"),
    ),
  };
}

export function mapHeroBatchResult(result: {
  records: HeroDetailRecord[];
  missingNames: string[];
}): HeroBatchResultDto {
  return {
    heroes: result.records.map(mapHeroDetail),
    missingNames: result.missingNames,
  };
}

export function mapMatchup(
  record: HeroMatchupRecord,
  type: HeroRelationType,
): HeroRelationDto {
  return {
    type,
    id: record.related_hero_id,
    hero_name: record.hero_name,
    img_src: record.img_src,
    role: mapRoles(record.role),
    lane: mapLanes(record.lane),
    speciality: mapSpecialities(record.speciality),
    weighted_score: record.weighted_score,
    tier: mapTier(record.tier),
  };
}

function mapHeroRelation(
  record: HeroRelationRecord,
  type: HeroRelationType,
): HeroRelationDto {
  return mapMatchup(record, type);
}

function mapHeroSkill(
  record: HeroDetailRecord["skills"][number],
): HeroSkillDto {
  return {
    skill_key: record.skill_key,
    skill_name: record.skill_name,
    skill_type: record.skill_type ?? "",
    skill_description: record.skill_description,
    skill_image_path: record.skill_image_path,
    skill_scaling: mapSkillScaling(record.skill_scaling),
    skill_effects: toReadJsonValue(record.skill_effects),
    image_url: record.image_url,
    cooldown: record.cooldown,
    cost: record.cost,
    fandom_type: record.fandom_type,
    fandom_name: record.fandom_name,
  };
}

function mapHeroExtraSkill(
  record: HeroDetailRecord["extra_skills"][number],
): HeroExtraSkillDto {
  return {
    skill_key: record.skill_key,
    source_skill_key: record.source_skill_key,
    skill_name: record.skill_name,
    skill_type: record.skill_type,
    skill_description: record.skill_description,
    cooldown: record.cooldown,
    cost: record.cost,
    skill_scaling: toReadJsonValue(record.skill_scaling),
    skill_effects: toReadJsonValue(record.skill_effects),
  };
}

function mapHeroGuide(
  record: HeroDetailRecord["guides"][number],
): HeroGuideDto {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    description: record.description,
    gameplayStrategy: record.gameplay_strategy,
    upvotes: record.upvotes,
    downvotes: record.downvotes,
    createdAt: toRequiredIsoDateString(record.created_at),
    updatedAt: toRequiredIsoDateString(record.updated_at),
    author: toReadJsonValue(record.author),
    builds: record.builds.map((build) => ({
      id: build.id,
      title: build.title,
      battleSpell: build.battle_spell,
      emblem: toReadJsonValue(build.emblem),
    })),
  };
}

function mapSkillScaling(value: unknown): HeroSkillScalingDto | null {
  const normalized = toReadJsonValue(value);
  if (
    !normalized ||
    typeof normalized !== "object" ||
    Array.isArray(normalized)
  ) {
    return null;
  }

  const levels = normalized.levels;
  const cooldown = normalized.cooldown;
  const manaCost = normalized.mana_cost;
  const baseDamage = normalized.base_damage;

  if (
    !isNumberArray(levels) ||
    typeof cooldown !== "string" ||
    !isNumberArray(manaCost) ||
    !isNumberArray(baseDamage)
  ) {
    return null;
  }

  return {
    levels,
    cooldown,
    mana_cost: manaCost,
    base_damage: baseDamage,
  };
}

function mapRoles(value: unknown): HeroRole[] {
  return mapJsonStringArray(value).filter(
    (entry): entry is HeroRole => heroRoleSchema.safeParse(entry).success,
  );
}

function mapLanes(value: unknown): HeroLane[] {
  return mapJsonStringArray(value).filter(
    (entry): entry is HeroLane => heroLaneSchema.safeParse(entry).success,
  );
}

function mapSpecialities(value: unknown): HeroSpeciality[] {
  const aliases: Readonly<Record<string, HeroSpeciality>> = {
    "Crowd Control": "CrowdControl",
    "Magic Damage": "MagicDamage",
    "Mixed Damage": "MixedDamage",
  };

  return mapJsonStringArray(value).flatMap((entry) => {
    const parsed = heroSpecialitySchema.safeParse(aliases[entry] ?? entry);
    return parsed.success ? [parsed.data] : [];
  });
}

function mapTier(value: string): HeroTier {
  const parsed = heroTierSchema.safeParse(value);
  return parsed.success ? parsed.data : "D";
}

function isNumberArray(value: unknown): value is number[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "number")
  );
}
