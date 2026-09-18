export interface MLBBHomeData {
  success: boolean;
  message: string;
  data: Data;
}

export interface Data {
  topHeroesByPickRate: TopHeroesByRate[];
  topHeroesByWinRate: TopHeroesByRate[];
  topItems: TopItem[];
  latestPosts: LatestPost[];
  topTierHeroes: TopTierHero[];
  currentMetaHeroes: CurrentMetaHero[];
}

export interface CurrentMetaHero {
  hero_name: string;
  img_src: string;
}

export interface LatestPost {
  id: number;
  user_id: number;
  title: string;
  slug: string;
  content: string;
  created_at: Date;
  updated_at: Date;
  views_count: number;
  is_pinned: number;
  is_locked: number;
  status: string;
  username: string;
  comment_count: number;
  likes: number;
  dislikes: number;
}

export interface TopHeroesByRate {
  id: number;
  hero_name: string;
  img_src: string;
  pick_rate: number;
  win_rate?: number;
}

export interface TopItem {
  name: string;
  image_path: string;
}

export interface TopTierHero {
  id: number;
  hero_name: string;
  img_src: string;
  tier: string;
  score: number;
}

// internal hero tier data
// GET /hero/hero-tiers
export interface HeroTiersResponse {
  success: boolean;
  message: string;
  data: HeroTierArray;
}

export interface HeroTierArray {
  heroes: HeroTier[];
  lastUpdated: string | Date;
}

export interface HeroTier {
  hero_id: number;
  hero_name: string;
  img_src: string;
  role: HeroTierRole[];
  lane: Lane[];
  speciality: Speciality[];
  tier: HeroTierTier;
  previous_tier?: string | null;
  score: number;
}

export enum Lane {
  ExpLane = "Exp Lane",
  GoldLane = "Gold Lane",
  Jungle = "Jungle",
  MidLane = "Mid Lane",
  Roam = "Roam",
}

export enum HeroTierTier {
  A = "A",
  B = "B",
  C = "C",
  D = "D",
  S = "S",
  Ss = "SS",
}

export enum HeroTierRole {
  Assassin = "Assassin",
  Fighter = "Fighter",
  Mage = "Mage",
  Marksman = "Marksman",
  Support = "Support",
  Tank = "Tank",
}

export enum Speciality {
  Burst = "Burst",
  Charge = "Charge",
  Chase = "Chase",
  Control = "Control",
  CrowdControl = "Crowd Control",
  Damage = "Damage",
  Finisher = "Finisher",
  Guard = "Guard",
  Initiator = "Initiator",
  MagicDamage = "Magic Damage",
  MixedDamage = "Mixed Damage",
  Poke = "Poke",
  Push = "Push",
  Regen = "Regen",
  Support = "Support",
}

// hero page `/api/hero/:heroId`
export interface SingleHero {
  success: boolean;
  message: string;
  data: SingleHeroData;
}

export interface SingleHeroData {
  id: number;
  hero_name: string;
  channel_id: number;
  img_src: string;
  role: string[];
  lane: Lane[];
  speciality: string[];
  tier: string;
  previous_tier: string;
  score: number;
  statistics: SingleHeroStatistic[];
  counters: SingleHeroCounter[];
  weakAgainst: SingleHeroCounter[];
  synergies: SingleHeroCounter[];
  skills: SingleHeroSkill[];
  extraSkills: ExtraSkill[];
  ranks: HeroRank[];
  discussionPosts: DiscussionPost[];
  relatedHeroes: RelatedHero[];
  guides: HeroGuide[];
  primary_role?: string | null;
  ban_rate?: number | null;
  contested?: boolean | null;
  lore?: string | null;
  region?: string | null;
  releaseDate?: string | null;
  priceGold?: number | null;
  priceDiamond?: number | null;
  damageType?: string | null;
  basicAttackType?: string | null;
  skillResource?: string | null;
  baseStats?: unknown;
  ratings?: unknown;
  statsLevel15?: unknown;
  statsGrowth?: unknown;
  tierScore?: number | null;
  tierBanRate?: number | null;
  insight?: unknown;
  statisticsUpdatedAt?: Date | null;
}

export interface SingleHeroCounter {
  type?: SingleHeroCounterType;
  id: number;
  hero_name: string;
  img_src: string;
  role: string[];
  lane: Lane[];
  speciality: string[];
  weighted_score: number;
  tier: string;
}

export interface CounterPickHero {
  id: number;
  hero_name: string;
  img_src: string;
  role: string[];
  lane: Lane[];
  tier: string;
  score: number;
  counters: SingleHeroCounter[];
}

export enum SingleHeroCounterType {
  Counters = "counters",
  WeakAgainst = "weak_against",
  Synergies = "synergies",
}

export interface SingleHeroSkill {
  skill_key: string;
  skill_name: string;
  skill_type: string;
  skill_description: string;
  skill_image_path: string;
  skill_scaling: SkillScaling | null;
  skill_effects: unknown;
  image_url?: string | null;
  cooldown?: string | null;
  cost?: string | null;
  fandom_type?: string | null;
  fandom_name?: string | null;
}

export interface ExtraSkill {
  skill_key: string;
  source_skill_key: string;
  skill_name: string;
  skill_type: string;
  skill_description: string;
  cooldown: string | null;
  cost: string | null;
  skill_scaling: unknown;
  skill_effects: unknown;
}

export interface HeroRank {
  id: number;
  name: string;
}

export interface DiscussionPost {
  id: number;
  title: string;
  slug: string;
  views_count: number;
  created_at: Date;
  author: string;
}

export interface RelatedHero {
  id: number;
  hero_name: string;
  img_src: string;
  role: string;
  primary_role: string;
  tier: string;
  score: number;
}

export interface HeroGuide {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  gameplayStrategy: string;
  upvotes: number;
  downvotes: number;
  createdAt: Date;
  updatedAt: Date;
  author: unknown;
  builds: HeroGuideBuild[];
}

export interface HeroGuideBuild {
  id: number;
  title: string;
  battleSpell: string | null;
  emblem: unknown;
}

export interface EmblemAttribute {
  label: string;
  value: string;
}

export interface Emblem {
  id: number;
  name: string;
  imgSrc: string | null;
  attributes: EmblemAttribute[];
}

export interface SkillScaling {
  levels: number[];
  cooldown: string;
  mana_cost: number[];
  base_damage: number[];
}

export interface SingleHeroStatistic {
  hero_id: number;
  pick_rate: number;
  win_rate: number;
  ban_rate: number;
  rank_name: string;
  rank_id: number;
  timeframe_name: TimeframeName;
  timeframe_id: number;
  created_at: Date;
}

export enum TimeframeName {
  Past15Days = "Past 15 days",
  Past1Day = "Past 1 day",
  Past30Days = "Past 30 days",
  Past3Days = "Past 3 days",
  Past7Days = "Past 7 days",
}

// Release/patch metadata
export interface PatchRelease {
  id: string;
  label: string;
  version?: string | null;
  source: string;
  source_url?: string | null;
  published_at?: Date | null;
  captured_at: Date;
  notes?: string | null;
  created_at: Date;
  updated_at: Date;
  patch_changes?: PatchChange[];
}

export interface PatchChange {
  id: string;
  patch_release_id: string;
  subject_type: "hero" | "item" | "system" | "ui";
  subject_identifier: string;
  change_type: "buff" | "nerf" | "rework" | "new" | "removed" | "adjusted";
  summary: string;
  excerpt?: string | null;
  created_at: Date;
}

export interface MetaSnapshot {
  patch_release: PatchRelease;
  captured_at: Date;
  rank_scope?: string;
  timeframe_scope?: string;
}
