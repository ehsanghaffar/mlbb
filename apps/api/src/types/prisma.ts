import { Prisma } from "@mlbb/db/types"

export type HeroWithRelations = Prisma.HeroGetPayload<{
  include: {
    statistics: true
    relations: true
    skills: true
    extra_skills: true
    ranks: true
    discussion_posts: true
    related_heroes: true
    guides: { include: { builds: true } }
  }
}>

export type HeroForTierList = Prisma.HeroGetPayload<{
  select: {
    id: true
    hero_name: true
    img_src: true
    role: true
    lane: true
    speciality: true
    tier: true
    previous_tier: true
    score: true
  }
}>

export type HeroWithCounters = Prisma.HeroGetPayload<{
  select: {
    id: true
    hero_name: true
    img_src: true
    role: true
    lane: true
    tier: true
    score: true
    relations: {
      where: { type: "weak_against" }
      orderBy: { weighted_score: "desc" }
      select: {
        related_hero_id: true
        hero_name: true
        img_src: true
        role: true
        lane: true
        speciality: true
        weighted_score: true
        tier: true
      }
    }
  }
}>

export type EmblemModel = Prisma.EmblemGetPayload<{
  select: {
    id: true
    name: true
    img_src: true
    attributes: true
  }
}>

export type PatchReleaseWithChanges = Prisma.PatchReleaseGetPayload<{
  include: { patch_changes: true }
}>

export type PatchChangeModel = Prisma.PatchChangeGetPayload<{
  include: { patch_release: true }
}>