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
  data:    HeroTier[];
}

export interface HeroTier {
  hero_id:       number;
  hero_name:     string;
  img_src:       string;
  role:          HeroTierRole[];
  lane:          HeroTierLane[];
  speciality:    Speciality[];
  tier:          HeroTierTier;
  previous_tier: HeroTierTier;
  score:         number;
}

export enum HeroTierLane {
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
