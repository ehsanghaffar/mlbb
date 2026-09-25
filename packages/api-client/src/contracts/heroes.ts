import { z } from "zod";
import {
  createLimitSchema,
  cursorSchema,
  HERO_BATCH_MAX_NAMES,
  MAX_LIST_LIMIT,
  type JsonValue,
} from "./common.ts";
import type { PatchChangeDto, PatchSummaryDto } from "./patches.ts";
import type { StatisticDto } from "./statistics.ts";

export const heroRoleSchema = z.enum([
  "Assassin",
  "Fighter",
  "Mage",
  "Marksman",
  "Support",
  "Tank",
]);

export const heroLaneSchema = z.enum([
  "Exp Lane",
  "Gold Lane",
  "Jungle",
  "Mid Lane",
  "Roam",
]);

export const heroTierSchema = z.enum(["S", "SS", "A", "B", "C", "D"]);

export const heroSpecialitySchema = z.enum([
  "Burst",
  "Charge",
  "Chase",
  "Control",
  "CrowdControl",
  "Damage",
  "Finisher",
  "Guard",
  "Initiator",
  "MagicDamage",
  "MixedDamage",
  "Poke",
  "Push",
  "Regen",
  "Support",
]);

export const heroListSortSchema = z.enum([
  "score_desc",
  "score_asc",
  "name_asc",
  "name_desc",
]);

export const heroMatchupSortSchema = z.enum([
  "score_desc",
  "score_asc",
  "name_asc",
  "name_desc",
]);

export const heroRelationTypeSchema = z.enum([
  "counters",
  "weak_against",
  "synergies",
]);

export const heroNameSchema = z.string().trim().min(1).max(100);

export const heroListInputSchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  roles: z.array(heroRoleSchema).max(10).optional(),
  lanes: z.array(heroLaneSchema).max(10).optional(),
  tiers: z.array(heroTierSchema).max(10).optional(),
  sort: heroListSortSchema.default("score_desc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),
});

export const heroDetailInputSchema = z.object({
  hero: heroNameSchema,
});

export const heroBatchInputSchema = z.object({
  names: z.array(heroNameSchema).min(1).max(HERO_BATCH_MAX_NAMES),
});

export const heroMatchupListInputSchema = z.object({
  heroName: heroNameSchema,
  relationType: heroRelationTypeSchema,
  sort: heroMatchupSortSchema.default("score_desc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(50, 100),
});

export const counterOptionsInputSchema = z.object({
  limit: createLimitSchema(MAX_LIST_LIMIT, MAX_LIST_LIMIT),
});

export type HeroRole = z.output<typeof heroRoleSchema>;
export type HeroLane = z.output<typeof heroLaneSchema>;
export type HeroTier = z.output<typeof heroTierSchema>;
export type HeroSpeciality = z.output<typeof heroSpecialitySchema>;
export type HeroListSort = z.output<typeof heroListSortSchema>;
export type HeroMatchupSort = z.output<typeof heroMatchupSortSchema>;
export type HeroRelationType = z.output<typeof heroRelationTypeSchema>;
export type HeroListInput = z.input<typeof heroListInputSchema>;
export type HeroDetailInput = z.input<typeof heroDetailInputSchema>;
export type HeroBatchInput = z.input<typeof heroBatchInputSchema>;
export type HeroMatchupListInput = z.input<typeof heroMatchupListInputSchema>;
export type CounterOptionsInput = z.input<typeof counterOptionsInputSchema>;

export interface HeroSummaryDto {
  hero_id: number;
  hero_name: string;
  img_src: string;
  role: HeroRole[];
  lane: HeroLane[];
  speciality: HeroSpeciality[];
  tier: HeroTier;
  previous_tier: HeroTier | null;
  score: number;
}

export interface HeroRelationDto {
  type: HeroRelationType;
  id: number;
  hero_name: string;
  img_src: string;
  role: HeroRole[];
  lane: HeroLane[];
  speciality: HeroSpeciality[];
  weighted_score: number;
  tier: HeroTier;
}

export interface HeroSkillScalingDto {
  levels: number[];
  cooldown: string;
  mana_cost: number[];
  base_damage: number[];
}

export interface HeroSkillDto {
  skill_key: string;
  skill_name: string;
  skill_type: string;
  skill_description: string;
  skill_image_path: string;
  skill_scaling: HeroSkillScalingDto | null;
  skill_effects: JsonValue;
  image_url?: string | null;
  cooldown?: string | null;
  cost?: string | null;
  fandom_type?: string | null;
  fandom_name?: string | null;
}

export interface HeroExtraSkillDto {
  skill_key: string;
  source_skill_key: string;
  skill_name: string;
  skill_type: string;
  skill_description: string;
  cooldown: string | null;
  cost: string | null;
  skill_scaling: JsonValue;
  skill_effects: JsonValue;
}

export interface HeroRankDto {
  id: number;
  name: string;
}

export interface HeroDiscussionPostDto {
  id: number;
  title: string;
  slug: string;
  views_count: number;
  created_at: string;
  author: string;
}

export interface HeroRelatedDto {
  id: number;
  hero_name: string;
  img_src: string;
  role: string;
  primary_role: string;
  tier: HeroTier;
  score: number;
}

export interface HeroGuideBuildDto {
  id: number;
  title: string;
  battleSpell: string | null;
  emblem: JsonValue;
}

export interface HeroGuideDto {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  gameplayStrategy: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  updatedAt: string;
  author: JsonValue;
  builds: HeroGuideBuildDto[];
}

export interface HeroDetailDto {
  id: number;
  hero_name: string;
  channel_id: number;
  img_src: string;
  role: HeroRole[];
  lane: HeroLane[];
  speciality: HeroSpeciality[];
  tier: HeroTier;
  previous_tier: HeroTier;
  score: number;
  statistics: StatisticDto[];
  counters: HeroRelationDto[];
  weakAgainst: HeroRelationDto[];
  synergies: HeroRelationDto[];
  skills: HeroSkillDto[];
  extraSkills: HeroExtraSkillDto[];
  ranks: HeroRankDto[];
  discussionPosts: HeroDiscussionPostDto[];
  relatedHeroes: HeroRelatedDto[];
  guides: HeroGuideDto[];
  primary_role: string | null;
  ban_rate: number | null;
  contested: boolean | null;
  lore: string | null;
  region: string | null;
  releaseDate: string | null;
  priceGold: number | null;
  priceDiamond: number | null;
  damageType: string | null;
  basicAttackType: string | null;
  skillResource: string | null;
  baseStats: JsonValue;
  ratings: JsonValue;
  statsLevel15: JsonValue;
  statsGrowth: JsonValue;
  tierScore: number | null;
  tierBanRate: number | null;
  insight: JsonValue;
  statisticsUpdatedAt: string | null;
}

export interface HeroBatchResultDto {
  heroes: HeroDetailDto[];
  missingNames: string[];
}

export interface CounterOptionDto {
  id: number;
  hero_name: string;
  img_src: string;
  role: HeroRole[];
  lane: HeroLane[];
  tier: HeroTier;
  score: number;
  counters: HeroRelationDto[];
}

export interface HeroPageDataDto {
  hero: HeroDetailDto | null;
  latestPatch: PatchSummaryDto | null;
  patchChanges: PatchChangeDto[];
}
