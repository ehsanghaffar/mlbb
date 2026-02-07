export interface MLBBHomeData {
  success: boolean;
  message: string;
  data:    Data;
}

export interface Data {
  topHeroesByPickRate: TopHeroesByRate[];
  topHeroesByWinRate:  TopHeroesByRate[];
  topItems:            TopItem[];
  latestPosts:         LatestPost[];
  topTierHeroes:       TopTierHero[];
  currentMetaHeroes:   CurrentMetaHero[];
}

export interface CurrentMetaHero {
  hero_name: string;
  img_src:   string;
}

export interface LatestPost {
  id:            number;
  user_id:       number;
  title:         string;
  slug:          string;
  content:       string;
  created_at:    Date;
  updated_at:    Date;
  views_count:   number;
  is_pinned:     number;
  is_locked:     number;
  status:        string;
  username:      string;
  comment_count: number;
  likes:         number;
  dislikes:      number;
}

export interface TopHeroesByRate {
  id:        number;
  hero_name: string;
  img_src:   string;
  pick_rate: number;
  win_rate?: number;
}

export interface TopItem {
  name:       string;
  image_path: string;
}

export interface TopTierHero {
  id:        number;
  hero_name: string;
  img_src:   string;
  tier:      string;
  score:     number;
}

export interface HeroTierPage {
  success: boolean;
  message: string;
  data:    HeroTierArray
}

export interface HeroTierArray {
  heroes: HeroTier[];
  lastUpdated: string;
}

export interface HeroTier {
  hero_id:       number;
  hero_name:     string;
  img_src:       string;
  role:          HeroTierRole[];
  lane:          Lane[];
  speciality:    Speciality[];
  tier:          HeroTierTier;
  previous_tier: HeroTierTier;
  score:         number;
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
  data:    SingleHeroData;
}

export interface SingleHeroData {
  id:            number;
  hero_name:     string;
  channel_id:    number;
  img_src:       string;
  role:          string[];
  lane:          Lane[];
  speciality:    string[];
  tier:          string;
  previous_tier: string;
  score:         number;
  statistics:    SingleHeroStatistic[];
  counters:      SingleHeroCounter[];
  weakAgainst:   SingleHeroCounter[];
  synergies:     SingleHeroCounter[];
  skills:        SingleHeroSkill[];
}

export interface SingleHeroCounter {
  type?:          SingleHeroCounterType;
  id:             number;
  hero_name:      string;
  img_src:        string;
  role:           string[];
  lane:           Lane[];
  speciality:     string[];
  weighted_score: number;
  tier:           string;
}

export enum SingleHeroCounterType {
  Counters = "counters",
  WeakAgainst = "weak_against",
  Synergies = "synergies",
}

export interface SingleHeroSkill {
  skill_key:         string;
  skill_name:        string;
  skill_type:        string;
  skill_description: string;
  skill_image_path:  string;
  skill_scaling:     SkillScaling | null;
  skill_effects:     null;
}

export interface SkillScaling {
  levels:      number[];
  cooldown:    string;
  mana_cost:   number[];
  base_damage: number[];
}

export interface SingleHeroStatistic {
  hero_id:        number;
  pick_rate:      number;
  win_rate:       number;
  ban_rate:       number;
  rank_name:      string;
  rank_id:        number;
  timeframe_name: TimeframeName;
  timeframe_id:   number;
  created_at:     Date;
}

export enum TimeframeName {
  Past15Days = "Past 15 days",
  Past1Day = "Past 1 day",
  Past30Days = "Past 30 days",
  Past3Days = "Past 3 days",
  Past7Days = "Past 7 days",
}
