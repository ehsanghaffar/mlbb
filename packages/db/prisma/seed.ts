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

function readJson(file: string) {
  const p = path.join(DATA_DIR, file);
  return JSON.parse(fs.readFileSync(p, "utf-8"));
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
