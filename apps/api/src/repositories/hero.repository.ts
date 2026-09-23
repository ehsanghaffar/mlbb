import { prisma } from "@mlbb/db/client"
import type { HeroForTierList, HeroWithRelations, HeroWithCounters } from "../types/prisma.js"

const TIER_SELECT = {
  id: true,
  hero_name: true,
  img_src: true,
  role: true,
  lane: true,
  speciality: true,
  tier: true,
  previous_tier: true,
  score: true
} as const

const HERO_FULL_INCLUDE = {
  statistics: true,
  relations: true,
  skills: true,
  extra_skills: true,
  ranks: true,
  discussion_posts: true,
  related_heroes: true,
  guides: { include: { builds: true } }
} as const

export const heroRepository = {
  async findTopByScore(limit: number) {
    return prisma.hero.findMany({
      orderBy: { score: "desc" },
      take: limit,
      select: {
        id: true,
        hero_name: true,
        img_src: true,
        tier: true,
        score: true
      }
    })
  },

  async findAllForTierList(): Promise<HeroForTierList[]> {
    return prisma.hero.findMany({
      orderBy: { score: "desc" },
      select: TIER_SELECT
    })
  },

  async findByName(name: string): Promise<HeroWithRelations | null> {
    return prisma.hero.findFirst({
      where: {
        hero_name: {
          equals: name.trim().toLowerCase(),
          mode: "insensitive"
        }
      },
      include: HERO_FULL_INCLUDE
    })
  },

  async findWithCounters(): Promise<HeroWithCounters[]> {
    return prisma.hero.findMany({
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
            tier: true
          }
        }
      }
    })
  },

  async findBatch(names: string[]) {
    return Promise.all(names.map(n => this.findByName(n)))
  }
}