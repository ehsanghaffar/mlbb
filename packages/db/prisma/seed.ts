import fs from "fs";
import path from "path";
import { config as loadEnv } from "dotenv";
// Use generated client directly to avoid resolution issues in dev/test environments
import { prisma } from "../src/client.ts";

function findRepoRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(dir, ".env"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

const repoRoot = findRepoRoot();

loadEnv({
  path: [".env.development.local", ".env.local", ".env"].map((f) => path.join(repoRoot, f)),
});

const DATA_DIR = path.join(process.cwd(), "prisma", "initial-data");
const HEROES_DATA_FILE = path.join(repoRoot, "heroes-data.json");

function readJson(file: string) {
  const p = path.join(DATA_DIR, file);
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

function readHeroesDataset() {
  if (!fs.existsSync(HEROES_DATA_FILE)) return [];
  const payload = JSON.parse(fs.readFileSync(HEROES_DATA_FILE, "utf-8"));
  return Array.isArray(payload?.data?.heroes) ? payload.data.heroes : [];
}

async function seedHeroesDataset() {
  const heroes = readHeroesDataset();

  for (const h of heroes) {
    await prisma.hero.upsert({
      where: { id: h.id },
      update: {
        hero_name: h.hero_name,
        channel_id: Number(h.channel_id),
        img_src: h.img_src,
        primary_role: h.primary_role ?? null,
        tier: h.tier,
        previous_tier: h.previous_tier ?? null,
        score: Number(h.score),
        ban_rate: Number(h.ban_rate),
        contested: Boolean(h.contested),
        role: h.role ?? [],
        lane: h.lane ?? [],
        speciality: h.speciality ?? [],
        lore: h.lore ?? null,
        region: h.region ?? null,
        release_date: h.releaseDate ?? null,
        price_gold: h.priceGold ?? null,
        price_diamond: h.priceDiamond ?? null,
        damage_type: h.damageType ?? null,
        basic_attack_type: h.basicAttackType ?? null,
        skill_resource: h.skillResource ?? null,
        base_stats: h.baseStats ?? null,
        ratings: h.ratings ?? null,
        stats_level_15: h.statsLevel15 ?? null,
        stats_growth: h.statsGrowth ?? null,
        tier_score: h.tierScore ?? null,
        tier_ban_rate: h.tierBanRate ?? null,
        insight: h.insight ?? null,
        statistics_updated_at: h.statisticsUpdatedAt ? new Date(h.statisticsUpdatedAt) : null,
      },
      create: {
        id: h.id,
        hero_name: h.hero_name,
        channel_id: Number(h.channel_id),
        img_src: h.img_src,
        primary_role: h.primary_role ?? null,
        tier: h.tier,
        previous_tier: h.previous_tier ?? null,
        score: Number(h.score),
        ban_rate: Number(h.ban_rate),
        contested: Boolean(h.contested),
        role: h.role ?? [],
        lane: h.lane ?? [],
        speciality: h.speciality ?? [],
        lore: h.lore ?? null,
        region: h.region ?? null,
        release_date: h.releaseDate ?? null,
        price_gold: h.priceGold ?? null,
        price_diamond: h.priceDiamond ?? null,
        damage_type: h.damageType ?? null,
        basic_attack_type: h.basicAttackType ?? null,
        skill_resource: h.skillResource ?? null,
        base_stats: h.baseStats ?? null,
        ratings: h.ratings ?? null,
        stats_level_15: h.statsLevel15 ?? null,
        stats_growth: h.statsGrowth ?? null,
        tier_score: h.tierScore ?? null,
        tier_ban_rate: h.tierBanRate ?? null,
        insight: h.insight ?? null,
        statistics_updated_at: h.statisticsUpdatedAt ? new Date(h.statisticsUpdatedAt) : null,
      },
    });

    for (const s of h.statistics ?? []) {
      await prisma.statistic.upsert({
        where: {
          hero_id_timeframe_id_rank_id_created_at: {
            hero_id: h.id,
            timeframe_id: Number(s.timeframe_id),
            rank_id: Number(s.rank_id),
            created_at: new Date(s.created_at),
          },
        },
        update: {
          pick_rate: Number(s.pick_rate),
          win_rate: Number(s.win_rate),
          ban_rate: Number(s.ban_rate),
          rank_name: s.rank_name,
          timeframe_name: s.timeframe_name,
        },
        create: {
          hero_id: h.id,
          pick_rate: Number(s.pick_rate),
          win_rate: Number(s.win_rate),
          ban_rate: Number(s.ban_rate),
          rank_name: s.rank_name,
          rank_id: Number(s.rank_id),
          timeframe_name: s.timeframe_name,
          timeframe_id: Number(s.timeframe_id),
          created_at: new Date(s.created_at),
        },
      });
    }

    for (const relation of [
      ...(h.counters ?? []).map((item) => ({ ...item, type: "counters" })),
      ...(h.weakAgainst ?? []).map((item) => ({ ...item, type: "weak_against" })),
      ...(h.synergies ?? []).map((item) => ({ ...item, type: "synergies" })),
    ]) {
      await prisma.relation.upsert({
        where: {
          hero_id_related_hero_id_type: {
            hero_id: h.id,
            related_hero_id: relation.id,
            type: relation.type,
          },
        },
        update: {
          tier: relation.tier,
          weighted_score: Number(relation.weighted_score),
          hero_name: relation.hero_name,
          img_src: relation.img_src,
          role: relation.role ?? [],
          lane: relation.lane ?? [],
          speciality: relation.speciality ?? [],
        },
        create: {
          hero_id: h.id,
          related_hero_id: relation.id,
          type: relation.type,
          tier: relation.tier,
          weighted_score: Number(relation.weighted_score),
          hero_name: relation.hero_name,
          img_src: relation.img_src,
          role: relation.role ?? [],
          lane: relation.lane ?? [],
          speciality: relation.speciality ?? [],
        },
      });
    }

    for (const skill of h.skills ?? []) {
      await prisma.skill.upsert({
        where: { hero_id_skill_key: { hero_id: h.id, skill_key: skill.skill_key } },
        update: {
          skill_name: skill.name,
          skill_type: skill.type ?? null,
          skill_description: skill.description,
          skill_image_path: skill.image_path ?? "",
          skill_scaling: skill.scaling ?? null,
          skill_effects: skill.effects ?? null,
          image_url: skill.image_url ?? null,
          cooldown: skill.cooldown ?? null,
          cost: skill.cost ?? null,
          fandom_type: skill.fandomType,
          fandom_name: skill.fandomName,
        },
        create: {
          hero_id: h.id,
          skill_key: skill.skill_key,
          skill_name: skill.name,
          skill_type: skill.type ?? null,
          skill_description: skill.description,
          skill_image_path: skill.image_path ?? "",
          skill_scaling: skill.scaling ?? null,
          skill_effects: skill.effects ?? null,
          image_url: skill.image_url ?? null,
          cooldown: skill.cooldown ?? null,
          cost: skill.cost ?? null,
          fandom_type: skill.fandomType,
          fandom_name: skill.fandomName,
        },
      });
    }

    for (const skill of h.extraSkills ?? []) {
      await prisma.extraSkill.upsert({
        where: {
          hero_id_skill_key_skill_name: {
            hero_id: h.id,
            skill_key: skill.skill_key,
            skill_name: skill.name,
          },
        },
        update: {
          source_skill_key: skill.source_skill_key,
          skill_name: skill.name,
          skill_type: skill.type,
          skill_description: skill.description,
          cooldown: skill.cooldown ?? null,
          cost: skill.cost ?? null,
          skill_scaling: skill.scaling ?? null,
          skill_effects: skill.effects ?? null,
        },
        create: {
          hero_id: h.id,
          skill_key: skill.skill_key,
          source_skill_key: skill.source_skill_key,
          skill_name: skill.name,
          skill_type: skill.type,
          skill_description: skill.description,
          cooldown: skill.cooldown ?? null,
          cost: skill.cost ?? null,
          skill_scaling: skill.scaling ?? null,
          skill_effects: skill.effects ?? null,
        },
      });
    }

    for (const rank of h.ranks ?? []) {
      await prisma.rank.upsert({
        where: { hero_id_id: { hero_id: h.id, id: rank.id } },
        update: { name: rank.name },
        create: { hero_id: h.id, id: rank.id, name: rank.name },
      });
    }

    for (const post of h.discussionPosts ?? []) {
      await prisma.discussionPost.upsert({
        where: { hero_id_id: { hero_id: h.id, id: post.id } },
        update: {
          title: post.title,
          slug: post.slug,
          views_count: Number(post.views_count),
          created_at: new Date(post.created_at),
          author: post.author,
        },
        create: {
          hero_id: h.id,
          id: post.id,
          title: post.title,
          slug: post.slug,
          views_count: Number(post.views_count),
          created_at: new Date(post.created_at),
          author: post.author,
        },
      });
    }

    for (const related of h.relatedHeroes ?? []) {
      await prisma.relatedHero.upsert({
        where: {
          hero_id_related_hero_id: { hero_id: h.id, related_hero_id: related.id },
        },
        update: {
          hero_name: related.hero_name,
          img_src: related.img_src,
          role: related.role,
          primary_role: related.primary_role,
          tier: related.tier,
          score: Number(related.score),
        },
        create: {
          hero_id: h.id,
          related_hero_id: related.id,
          hero_name: related.hero_name,
          img_src: related.img_src,
          role: related.role,
          primary_role: related.primary_role,
          tier: related.tier,
          score: Number(related.score),
        },
      });
    }

    for (const guide of h.guides ?? []) {
      await prisma.guide.upsert({
        where: { hero_id_id: { hero_id: h.id, id: guide.id } },
        update: {
          title: guide.title,
          slug: guide.slug,
          description: guide.description ?? null,
          gameplay_strategy: guide.gameplayStrategy,
          upvotes: Number(guide.upvotes),
          downvotes: Number(guide.downvotes),
          created_at: new Date(guide.createdAt),
          updated_at: new Date(guide.updatedAt),
          author: guide.author,
        },
        create: {
          hero_id: h.id,
          id: guide.id,
          title: guide.title,
          slug: guide.slug,
          description: guide.description ?? null,
          gameplay_strategy: guide.gameplayStrategy,
          upvotes: Number(guide.upvotes),
          downvotes: Number(guide.downvotes),
          created_at: new Date(guide.createdAt),
          updated_at: new Date(guide.updatedAt),
          author: guide.author,
        },
      });

      for (const build of guide.builds ?? []) {
        await prisma.guideBuild.upsert({
          where: {
            guide_hero_id_guide_id_id: { guide_hero_id: h.id, guide_id: guide.id, id: build.id },
          },
          update: {
            title: build.title,
            battle_spell: build.battleSpell,
            emblem: build.emblem,
          },
          create: {
            id: build.id,
            title: build.title,
            battle_spell: build.battleSpell,
            emblem: build.emblem,
            guide: {
              connect: {
                hero_id_id: {
                  hero_id: h.id,
                  id: guide.id,
                },
              },
            },
          },
        });
      }
    }
  }

  return heroes.length;
}

async function seedHeroes() {
  const topHeroesPayload = readJson("get_top_heroes.json");
  const heroes = Array.isArray(topHeroesPayload?.data?.heroes) ? topHeroesPayload.data.heroes : [];

  for (const h of heroes) {
    const id = h.hero_id ?? h.id;
    if (!id) continue;
    await prisma.hero.upsert({
      where: { id },
      update: {
        hero_name: h.hero_name ?? h.hero_name,
        img_src: h.img_src ?? "",
        tier: h.tier ?? "",
        score: typeof h.score === "number" ? h.score : Number(h.score) || 0,
        role: h.role ?? [],
        lane: h.lane ?? [],
        speciality: h.speciality ?? [],
      },
      create: {
        id,
        hero_name: h.hero_name ?? "",
        channel_id: Number(h.channel_id ?? 0),
        img_src: h.img_src ?? "",
        tier: h.tier ?? "",
        previous_tier: h.previous_tier ?? null,
        score: typeof h.score === "number" ? h.score : Number(h.score) || 0,
        role: h.role ?? [],
        lane: h.lane ?? [],
        speciality: h.speciality ?? [],
      },
    });
  }
}

async function seedStatistics() {
  const statsPayload = readJson("get_hero_statistics.json");
  const stats = Array.isArray(statsPayload?.data?.heroes) ? statsPayload.data.heroes : [];

  for (const s of stats) {
    if (!s.hero_id) continue;
    // create statistic record; don't duplicate identical timestamp entries
    const exists = await prisma.statistic.findFirst({
      where: {
        hero_id: s.hero_id,
        timeframe_id: Number(s.timeframe_id ?? 0),
        rank_id: Number(s.rank_id ?? 0),
        created_at: new Date(s.created_at),
      },
    });
    if (exists) continue;
    await prisma.statistic.create({
      data: {
        hero_id: s.hero_id,
        pick_rate: Number(s.pick_rate ?? 0),
        win_rate: Number(s.win_rate ?? 0),
        ban_rate: Number(s.ban_rate ?? 0),
        rank_name: s.rank_name ?? "",
        rank_id: Number(s.rank_id ?? 0),
        timeframe_name: s.timeframe_name ?? "",
        timeframe_id: Number(s.timeframe_id ?? 0),
        created_at: s.created_at ? new Date(s.created_at) : new Date(),
      },
    });
  }
}

async function seedItems() {
  const itemsPayload = readJson("get_item_list.json");
  const items = Array.isArray(itemsPayload?.data?.items) ? itemsPayload.data.items : [];

  for (const it of items) {
    const id = it.id;
    if (!id) continue;
    await prisma.item.upsert({
      where: { id },
      update: {
        name: it.name ?? "",
        display_name: it.display_name ?? it.name ?? "",
        category: it.category ?? "",
        stats: it,
        passive_name: it.passive_name ?? null,
        passive_type: it.passive_type ?? null,
        passive_desc: it.passive_description ?? null,
        price_total: Number(it.price_total ?? 0),
        price_sell: Number(it.price_sell ?? 0),
        sellable: Number(it.sellable ?? 0),
        tags: it.tags ? (Array.isArray(it.tags) ? it.tags : String(it.tags).split(",")) : null,
        image_path: it.image_path ?? "",
      },
      create: {
        id,
        name: it.name ?? "",
        display_name: it.display_name ?? it.name ?? "",
        category: it.category ?? "",
        stats: it,
        passive_name: it.passive_name ?? null,
        passive_type: it.passive_type ?? null,
        passive_desc: it.passive_description ?? null,
        price_total: Number(it.price_total ?? 0),
        price_sell: Number(it.price_sell ?? 0),
        sellable: Number(it.sellable ?? 0),
        tags: it.tags ? (Array.isArray(it.tags) ? it.tags : String(it.tags).split(",")) : null,
        image_path: it.image_path ?? "",
      },
    });
  }
}

async function seedEmblems() {
  const emblemsPayload = readJson("get_emblem_list.json");
  const main = Array.isArray(emblemsPayload?.data?.main_emblems) ? emblemsPayload.data.main_emblems : [];
  const all = main;
  for (const e of all) {
    const id = e.id;
    if (!id) continue;
    await prisma.emblem.upsert({
      where: { id },
      update: {
        name: e.name ?? "",
        img_src: e.img_src ?? "",
        attributes: e.attributes ?? null,
      },
      create: {
        id,
        name: e.name ?? "",
        img_src: e.img_src ?? "",
        attributes: e.attributes ?? null,
      },
    });
  }
}

async function main() {
  console.log("Seeding initial data from prisma/initial-data...");
  try {
    const datasetCount = await seedHeroesDataset();
    if (datasetCount > 0) console.log(`Imported ${datasetCount} heroes from heroes-data.json.`);
    await seedHeroes();
    await seedStatistics();
    await seedItems();
    await seedEmblems();
    console.log("Seeding complete.");
  } catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

export default main;
