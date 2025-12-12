export interface Hero {
  hero_id: number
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
