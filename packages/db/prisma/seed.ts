import fs from "fs";
import path from "path";
import 'dotenv/config';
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
const HEROES_DATA_FILE = path.join(DATA_DIR, "heroes-data.json");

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
    await seedSession42PatchMetadata();
    console.log("Seeding complete.");
  } catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

async function seedSession42PatchMetadata() {
  console.log("Seeding Session 42 patch metadata...");

  // Upsert the Session 42 PatchRelease
  const release = await prisma.patchRelease.upsert({
    where: { label: "Session 42" },
    update: {
      source: "mobilelegends.com",
      source_url: "https://www.mobilelegends.com/news/articleldetail?newsid=3503357",
      captured_at: new Date(),
    },
    create: {
      label: "Session 42",
      source: "mobilelegends.com",
      source_url: "https://www.mobilelegends.com/news/articleldetail?newsid=3503357",
      captured_at: new Date(),
      notes: "Session 42 release with art overhaul and hero balance adjustments for 10th anniversary celebration.",
    },
  });

  // Patch changes from the official announcement
  const patchChanges = [
    {
      subject_type: "hero",
      subject_identifier: "Masha",
      change_type: "rework",
      summary: "Multi-HP bar mechanic with Feral state and wound-breaking mechanics",
      excerpt: "Masha has 3 HP bars and dies only when the last one is depleted. Masha gains Feral when dealing damage to heroes or creeps.",
    },
    {
      subject_type: "hero",
      subject_identifier: "Bruno",
      change_type: "rework",
      summary: "Kit and control optimizations for improved agility and striker capabilities",
      excerpt: "Energy Ball now prioritizes enemy heroes when bouncing between enemy units.",
    },
    {
      subject_type: "hero",
      subject_identifier: "Aulus",
      change_type: "buff",
      summary: "Early-game combat capability and income improvements",
      excerpt: "Jungler buff to help with early-game performance.",
    },
    {
      subject_type: "hero",
      subject_identifier: "Argus",
      change_type: "buff",
      summary: "Underperforming Jungler improvement",
      excerpt: "Jungler buff",
    },
    {
      subject_type: "hero",
      subject_identifier: "Aldous",
      change_type: "buff",
      summary: "Exp Lane early-game combat capability and farming with 20% Movement Speed bonus toward heroes",
      excerpt: "Gains 20% Movement Speed when moving toward enemy heroes while the skill is active. Gains 5 stacks of Soul Steal if the attack hits an enemy hero.",
    },
    {
      subject_type: "hero",
      subject_identifier: "Lukas",
      change_type: "buff",
      summary: "Jungler buff",
      excerpt: "Jungler buff",
    },
    {
      subject_type: "hero",
      subject_identifier: "Odette",
      change_type: "adjusted",
      summary: "Minor adjustments",
      excerpt: "Minor balance adjustments",
    },
    {
      subject_type: "hero",
      subject_identifier: "Sun",
      change_type: "adjusted",
      summary: "Adjustments to Doppelganger cooldown and attributes",
      excerpt: "Adjusted some values of Sun's Passive to keep its overall effectiveness unchanged.",
    },
    {
      subject_type: "hero",
      subject_identifier: "Marcel",
      change_type: "adjusted",
      summary: "Improved skill synergy and skill interrupt capabilities, reduced early-game damage",
      excerpt: "Marcel can now interrupt skills that require selecting a target location before dealing damage (e.g., Eudora's Ultimate and Vexana's Skill 2).",
    },
    {
      subject_type: "hero",
      subject_identifier: "Kalea",
      change_type: "buff",
      summary: "Comprehensive buff for Fighter-Support damage and survivability",
      excerpt: "Increased the hero's early-to-mid-game damage against high-HP units, the speed of killing the EXP Crab in the early game, and sustainability in team fights.",
    },
    {
      subject_type: "hero",
      subject_identifier: "Hanabi",
      change_type: "adjusted",
      summary: "Bounce damage falloff to limit sustained single-target output",
      excerpt: "Added a bounce damage falloff: when a Basic Attack or skill bounces repeatedly hits the same target, subsequent bounces deal less damage.",
    },
    {
      subject_type: "system",
      subject_identifier: "Vision Wisps",
      change_type: "new",
      summary: "Pickable Vision Wisps available across the map to reveal hidden enemy heroes",
      excerpt: "Pickable Vision Wisps are available across the map. Upon picking one up, the wisp circles around the hero for several seconds.",
    },
    {
      subject_type: "system",
      subject_identifier: "Turtle Mechanic",
      change_type: "adjusted",
      summary: "Turtle no longer grants shield; spawns allied Turtle on enemy's strongest lane",
      excerpt: "Defeating the Turtle no longer grants a shield. Instead, an allied Turtle will spawn on the enemy's strongest lane to help push it.",
    },
    {
      subject_type: "system",
      subject_identifier: "Enhanced Basic Attacks",
      change_type: "adjusted",
      summary: "Enhanced Basic Attacks triggered by skills can now hit turrets and apply HP Regen effects",
      excerpt: "All heroes' Enhanced Basic Attacks triggered by their own skills can now hit Turrets and apply their HP Regen effects.",
    },
    {
      subject_type: "system",
      subject_identifier: "Basic Attack Targeting",
      change_type: "adjusted",
      summary: "Improved targeting mechanics to reduce target-switching and prioritize hero pursuit",
      excerpt: "After a Basic Attack hits a hero, tapping the Basic Attack button repeatedly within a short time will now prioritize pursuing and re-attacking that same target.",
    },
  ];

  // Upsert patch changes
  for (const change of patchChanges) {
    await prisma.patchChange.upsert({
      where: {
        patch_release_id_subject_identifier: {
          patch_release_id: release.id,
          subject_identifier: change.subject_identifier,
        },
      },
      update: {
        change_type: change.change_type,
        summary: change.summary,
        excerpt: change.excerpt,
      },
      create: {
        patch_release_id: release.id,
        subject_type: change.subject_type,
        subject_identifier: change.subject_identifier,
        change_type: change.change_type,
        summary: change.summary,
        excerpt: change.excerpt,
      },
    });
  }

  console.log(`Seeded Session 42 release and ${patchChanges.length} patch changes.`);
}

if (require.main === module) {
  main();
}

export default main;
