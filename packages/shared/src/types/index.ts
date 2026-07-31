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
