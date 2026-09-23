import { heroRepository } from "../repositories/hero.repository.js"
import type { HeroForTierList, HeroWithRelations, HeroWithCounters } from "../types/prisma.js"

function parseJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return []
    }
  }
  return []
}

function parseLaneArray(value: unknown): string[] {
  return parseJsonArray(value)
}

function toHeroTier(hero: HeroForTierList) {
  return {
    hero_id: hero.id,
    hero_name: hero.hero_name,
    img_src: hero.img_src,
    role: parseJsonArray(hero.role),
    lane: parseLaneArray(hero.lane),
    speciality: parseJsonArray(hero.speciality),
    tier: hero.tier,
    previous_tier: hero.previous_tier ?? null,
    score: hero.score
  }
}

function mapRelation(r: HeroWithCounters["relations"][0]) {
  return {
    id: r.related_hero_id,
    hero_name: r.hero_name,
    img_src: r.img_src,
    role: parseJsonArray(r.role),
    lane: parseLaneArray(r.lane),
    speciality: parseJsonArray(r.speciality),
    weighted_score: r.weighted_score,
    tier: r.tier
  }
}

export const heroService = {
  async getHomeData() {
    const heroes = await heroRepository.findTopByScore(6)
    return {
      success: true,
      message: "Fetched from API",
      data: {
        topHeroesByPickRate: heroes.map((hero: { id: number; hero_name: string; img_src: string }) => ({
          id: hero.id,
          hero_name: hero.hero_name,
          img_src: hero.img_src,
          pick_rate: 0,
          win_rate: 0
        })),
        topHeroesByWinRate: heroes.map((hero: { id: number; hero_name: string; img_src: string }) => ({
          id: hero.id,
          hero_name: hero.hero_name,
          img_src: hero.img_src,
          pick_rate: 0,
          win_rate: 0
        })),
        topItems: [],
        latestPosts: [],
        topTierHeroes: heroes.map((hero: { id: number; hero_name: string; img_src: string; tier: string; score: number }) => ({
          id: hero.id,
          hero_name: hero.hero_name,
          img_src: hero.img_src,
          tier: hero.tier,
          score: hero.score
        })),
        currentMetaHeroes: heroes.map((hero: { hero_name: string; img_src: string }) => ({
          hero_name: hero.hero_name,
          img_src: hero.img_src
        }))
      }
    }
  },

  async getTierList() {
    const heroes = await heroRepository.findAllForTierList()
    return {
      success: true,
      message: "Fetched from API",
      data: {
        heroes: heroes.map(toHeroTier),
        lastUpdated: new Date().toISOString()
      }
    }
  },

  async getByName(name: string) {
    const record = await heroRepository.findByName(name)
    if (!record) throw new Error("Hero not found")

    const r = record as HeroWithRelations

    return {
      success: true,
      message: "Fetched from API",
      data: {
        id: r.id,
        hero_name: r.hero_name,
        channel_id: r.channel_id,
        img_src: r.img_src,
        role: parseJsonArray(r.role),
        lane: parseLaneArray(r.lane),
        speciality: parseJsonArray(r.speciality),
        tier: r.tier,
        previous_tier: r.previous_tier ?? r.tier,
        score: r.score,
        statistics: r.statistics.map((stat: typeof r.statistics[0]) => ({
          hero_id: stat.hero_id,
          pick_rate: stat.pick_rate,
          win_rate: stat.win_rate,
          ban_rate: stat.ban_rate,
          rank_name: stat.rank_name,
          rank_id: stat.rank_id,
          timeframe_name: stat.timeframe_name,
          timeframe_id: stat.timeframe_id,
          created_at: stat.created_at
        })),
        counters: r.relations
          .filter((rel: typeof r.relations[0]) => rel.type === "counters")
          .map(mapRelation),
        weakAgainst: r.relations
          .filter((rel: typeof r.relations[0]) => rel.type === "weak_against")
          .map(mapRelation),
        synergies: r.relations
          .filter((rel: typeof r.relations[0]) => rel.type === "synergies")
          .map(mapRelation),
        skills: r.skills.map((s: typeof r.skills[0]) => ({
          skill_key: s.skill_key,
          skill_name: s.skill_name,
          skill_type: s.skill_type ?? "",
          skill_description: s.skill_description,
          skill_image_path: s.skill_image_path,
          skill_scaling: s.skill_scaling,
          skill_effects: s.skill_effects,
          image_url: s.image_url,
          cooldown: s.cooldown,
          cost: s.cost,
          fandom_type: s.fandom_type,
          fandom_name: s.fandom_name
        })),
        extraSkills: r.extra_skills.map((s: typeof r.extra_skills[0]) => ({
          skill_key: s.skill_key,
          source_skill_key: s.source_skill_key,
          skill_name: s.skill_name,
          skill_type: s.skill_type,
          skill_description: s.skill_description,
          cooldown: s.cooldown,
          cost: s.cost,
          skill_scaling: s.skill_scaling,
          skill_effects: s.skill_effects
        })),
        ranks: r.ranks.map((rank: typeof r.ranks[0]) => ({ id: rank.id, name: rank.name })),
        discussionPosts: r.discussion_posts.map((p: typeof r.discussion_posts[0]) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          views_count: p.views_count,
          created_at: p.created_at,
          author: p.author
        })),
        relatedHeroes: r.related_heroes.map((rel: typeof r.related_heroes[0]) => ({
          id: rel.related_hero_id,
          hero_name: rel.hero_name,
          img_src: rel.img_src,
          role: rel.role,
          primary_role: rel.primary_role,
          tier: rel.tier,
          score: rel.score
        })),
        guides: r.guides.map((g: typeof r.guides[0]) => ({
          id: g.id,
          title: g.title,
          slug: g.slug,
          description: g.description,
          gameplayStrategy: g.gameplay_strategy,
          upvotes: g.upvotes,
          downvotes: g.downvotes,
          createdAt: g.created_at,
          updatedAt: g.updated_at,
          author: g.author,
          builds: g.builds.map((b: typeof g.builds[0]) => ({
            id: b.id,
            title: b.title,
            battleSpell: b.battle_spell,
            emblem: b.emblem
          }))
        })),
        primary_role: r.primary_role,
        ban_rate: r.ban_rate,
        contested: r.contested,
        lore: r.lore,
        region: r.region,
        releaseDate: r.release_date,
        priceGold: r.price_gold,
        priceDiamond: r.price_diamond,
        damageType: r.damage_type,
        basicAttackType: r.basic_attack_type,
        skillResource: r.skill_resource,
        baseStats: r.base_stats,
        ratings: r.ratings,
        statsLevel15: r.stats_level_15,
        statsGrowth: r.stats_growth,
        tierScore: r.tier_score,
        tierBanRate: r.tier_ban_rate,
        insight: r.insight,
        statisticsUpdatedAt: r.statistics_updated_at
      }
    }
  },

  async getBatch(names: string[]) {
    const results = await heroRepository.findBatch(names)
    return {
      success: true,
      data: {
        heroes: results.filter(Boolean),
        count: results.filter(Boolean).length
      }
    }
  },

  async getCounterPickData() {
    const heroes = await heroRepository.findWithCounters()
    return heroes.map((hero: HeroWithCounters) => ({
      id: hero.id,
      hero_name: hero.hero_name,
      img_src: hero.img_src,
      role: parseJsonArray(hero.role),
      lane: parseLaneArray(hero.lane),
      tier: hero.tier,
      score: hero.score,
      counters: hero.relations.map(mapRelation)
    }))
  }
}