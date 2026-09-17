export interface Hero {
  id: number
  channel_id: number
  hero_name: string
  img_src: string
  role: string[]
  lane: string[]
  speciality: string[]
  tier: string
  previous_tier: string
  score: number
  roleIcon?: string
}

export interface TierData {
  success: boolean
  message: string
  data: Hero[]
}

export interface Statistic {
  hero_id: number
  pick_rate: number
  win_rate: number
  ban_rate: number
  rank_name: string
  rank_id: number
  timeframe_name: string
  timeframe_id: number
  created_at: string
}

export interface CounterHero {
  type: "counters" | "weak_against" | "synergies"
  id: number
  hero_name: string
  img_src: string
  role: string[]
  lane: string[]
  speciality: string[]
  weighted_score: number
  tier: string
}

export interface Synergy {
  id: number
  hero_name: string
  img_src: string
  role: string[]
  lane: string[]
  speciality: string[]
  weighted_score: number
  tier: string
}

export interface Skill {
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


// partial hero model
export type PartialHero = Partial<Hero>

export interface HeroDetail extends PartialHero {
  statistics: Statistic[]
  counters: CounterHero[]
  weakAgainst: CounterHero[]
  synergies: Synergy[]
  skills: Skill[]
}

// Release/patch metadata
export interface PatchRelease {
  id: string
  label: string
  version?: string | null
  source: string
  source_url?: string | null
  published_at?: string | null
  captured_at: string
  notes?: string | null
}

export interface PatchChange {
  id: string
  patch_release_id: string
  subject_type: "hero" | "item" | "system" | "ui"
  subject_identifier: string
  change_type: "buff" | "nerf" | "rework" | "new" | "removed" | "adjusted"
  summary: string
  excerpt?: string | null
}

export interface MetaSnapshot {
  patch_release: PatchRelease
  captured_at: string
  rank_scope?: string
  timeframe_scope?: string
}
