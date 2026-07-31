export interface HeroDto {
  id: number;
  hero_name: string;
  channel_id: number;
  img_src: string;
  role: string[];
  lane: string[];
  speciality: string[];
  tier: string;
  previous_tier: Tier;
  score: number;
  statistics: HeroStatisticDto[];
  counters: HeroCounterDto[];
  weakAgainst: HeroCounterDto[];
  synergies: HeroCounterDto[];
  skills: HeroSkillDto[];
}
export interface RoleDto {
  id: number;
  role: Role;
  heroId: number;
}

export interface LaneDto {
  id: number;
  lane: Lane;
  heroId: number;
}

export type PartialHeroDto = Partial<HeroDto>;
export type PartialHeroDtoHeroDto = Omit<HeroDto, 'role' | 'lane' | 'speciality' | 'tier'> & {
  role: Role[];
  lane: Lane[];
  speciality: Speciality[];
  tier: Tier;
};
export interface HeroCounterDto {
  type?: CounterType;
  id: number;
  hero_name?: string;
  img_src: string;
  role: Role[];
  lane: Lane[];
  speciality: Speciality[];
  weighted_score: number;
  tier: Tier;
}

export enum Lane {
  ExpLane = "Exp Lane",
  GoldLane = "Gold Lane",
  Jungle = "Jungle",
  MidLane = "Mid Lane",
  Roam = "Roam",
}

export enum Role {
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

export enum Tier {
  A = "A",
  B = "B",
  C = "C",
  D = "D",
  S = "S",
  Ss = "SS",
}

export enum CounterType {
  Counters = "counters",
  WeakAgainst = "weak_against",
  Synergies = "synergies",
}

export interface HeroSkillDto {
  skill_key: SkillKey;
  skill_name: string;
  skill_type: null | string;
  skill_description: string;
  skill_image_path: null | string;
  skill_scaling: null;
  skill_effects: SkillEffectsDto | null;
}

export interface SkillEffectsDto {
  attack_effects: string;
}

export enum SkillKey {
  Passive = "passive",
  Skill1 = "skill_1",
  Skill2 = "skill_2",
  Ultimate = "ultimate",
}

export interface HeroStatisticDto {
  hero_id: number;
  pick_rate: number;
  win_rate: number;
  ban_rate: number;
  rank_name: RankName;
  rank_id: number;
  timeframe_name: TimeframeName;
  timeframe_id: number;
  created_at: Date;
}

export enum RankName {
  All = "ALL",
  Epic = "Epic",
  Legend = "Legend",
  Mythic = "Mythic",
  MythicalGlory = "Mythical Glory+",
  MythicalHonor = "Mythical Honor",
}

export enum TimeframeName {
  Past15Days = "Past 15 days",
  Past1Day = "Past 1 day",
  Past30Days = "Past 30 days",
  Past3Days = "Past 3 days",
  Past7Days = "Past 7 days",
}
