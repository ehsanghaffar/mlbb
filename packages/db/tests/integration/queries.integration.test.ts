import { afterAll, beforeEach, describe, expect, test } from "@jest/globals";
import { prisma } from "../../src/client.ts";
import {
  DatabaseConflictError,
  DatabaseQueryError,
  withDatabaseErrors,
} from "../../src/errors.ts";
import {
  findHeroByName,
  findHeroesByNames,
  findHeroMatchups,
  findCounterOptions,
  listHeroes,
} from "../../src/queries/heroes.ts";
import {
  findLatestStatistic,
  listStatisticLeaders,
  listStatistics,
} from "../../src/queries/statistics.ts";
import { listEmblems } from "../../src/queries/emblems.ts";
import { listItems } from "../../src/queries/items.ts";
import {
  findLatestPatchRelease,
  findPatchReleaseByLabel,
  listPatchChanges,
  upsertPatchSnapshot,
} from "../../src/queries/patches.ts";
import { closeDatabase, seedDatabase } from "./fixtures.ts";

async function createExplodeTrigger(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE FUNCTION e9_fail_explode()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
      IF NEW."subject_identifier" = 'Explode' THEN
        RAISE EXCEPTION 'e9 sentinel failure';
      END IF;
      RETURN NEW;
    END;
    $$
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TRIGGER e9_fail_explode_trigger
    BEFORE INSERT ON "PatchChange"
    FOR EACH ROW
    EXECUTE FUNCTION e9_fail_explode()
  `);
}

async function dropExplodeTrigger(): Promise<void> {
  await prisma.$executeRawUnsafe(
    'DROP TRIGGER IF EXISTS e9_fail_explode_trigger ON "PatchChange"',
  );
  await prisma.$executeRawUnsafe(
    "DROP FUNCTION IF EXISTS e9_fail_explode()",
  );
}

beforeEach(async () => {
  await seedDatabase();
});

afterAll(async () => {
  await dropExplodeTrigger();
  await closeDatabase();
});

describe("database integration lifecycle", () => {
  test("applies all migrations and keeps fixture names unique", async () => {
    const tables = await prisma.$queryRaw<{ table_name: string }[]>`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name IN ('Hero', 'PatchRelease', 'PatchChange', 'Emblem', 'Item')
      ORDER BY table_name
    `;
    const migrations = await prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*) AS count FROM "_prisma_migrations"
    `;
    const duplicateNames = await prisma.$queryRaw<{ name: string }[]>`
      SELECT LOWER(BTRIM("hero_name")) AS name
      FROM "Hero"
      GROUP BY LOWER(BTRIM("hero_name"))
      HAVING COUNT(*) > 1
    `;

    expect(tables.map(({ table_name }) => table_name)).toEqual([
      "Emblem",
      "Hero",
      "Item",
      "PatchChange",
      "PatchRelease",
    ]);
    expect(migrations).toHaveLength(1);
    expect(Number(migrations.at(0)?.count)).toBeGreaterThanOrEqual(6);
    expect(duplicateNames).toEqual([]);
  });
});

describe("hero queries", () => {
  test("filters JSON fields, orders ties stably, and paginates", async () => {
    const firstPage = await listHeroes({
      sort: "score_desc",
      limit: 2,
    });
    const secondPage = await listHeroes({
      sort: "score_desc",
      limit: 2,
      cursor: { id: firstPage.at(-1)!.id },
    });

    expect(firstPage.map(({ id }) => id)).toEqual([2, 1]);
    expect(secondPage.map(({ id }) => id)).toEqual([3, 4]);
    expect(
      [...firstPage, ...secondPage].map(({ id }) => id),
    ).toEqual([2, 1, 3, 4]);

    const laneMatches = await listHeroes({
      lanes: ["Gold Lane"],
      tiers: ["SS"],
      search: "miya",
      limit: 20,
    });
    expect(laneMatches.map(({ hero_name }) => hero_name)).toEqual(["Miya"]);
  });

  test("returns detail relations, normalized batch names, and missing names", async () => {
    const detail = await findHeroByName("  MIYA ");
    const batch = await findHeroesByNames([" miya ", "ALPHA", "missing", "alpha"]);

    expect(detail?.hero_name).toBe("Miya");
    expect(detail?.relations).toHaveLength(5);
    expect(detail?.statistics.map(({ id }) => id)).toEqual([106, 102, 103, 101]);
    expect(detail?.skills).toHaveLength(2);
    expect(detail?.extra_skills).toHaveLength(2);
    expect(batch.records.map(({ hero_name }) => hero_name)).toEqual([
      "Alpha",
      "Miya",
    ]);
    expect(batch.missingNames).toEqual(["missing"]);
  });

  test("paginates matchups by relation id and returns weak-against counters", async () => {
    const firstPage = await findHeroMatchups({
      heroName: "miya",
      relationType: "weak_against",
      limit: 1,
    });
    const secondPage = await findHeroMatchups({
      heroName: "miya",
      relationType: "weak_against",
      limit: 1,
      cursor: { id: firstPage[0]!.id },
    });
    const counters = await findCounterOptions(20);

    expect(firstPage.map(({ id }) => id)).toEqual([201]);
    expect(secondPage.map(({ id }) => id)).toEqual([202]);
    expect(
      counters.find(({ hero_name }) => hero_name === "Miya")?.counters.map(({ id }) => id),
    ).toEqual([201, 202]);
  });
});

describe("catalog, statistics, and patch reads", () => {
  test("reads emblems, items, statistics, and latest patch ties", async () => {
    const emblems = await listEmblems({ sort: "name_asc", limit: 2 });
    const nextEmblems = await listEmblems({
      sort: "name_asc",
      limit: 2,
      cursor: { id: emblems.at(-1)!.id },
    });
    const items = await listItems({ limit: 20 });
    const attackItems = await listItems({ category: "attack", limit: 20 });
    const latest = await findLatestPatchRelease(true);
    const byLabel = await findPatchReleaseByLabel("session 42");
    const latestStatistic = await findLatestStatistic({
      heroId: 1,
      rankId: 1,
      timeframeId: 1,
    });
    const leaders = await listStatisticLeaders({
      rankId: 1,
      timeframeId: 1,
      sort: "win_rate_desc",
      limit: 20,
    });
    const statistics = await listStatistics({
      heroId: 1,
      rankId: 1,
      timeframeId: 1,
      sort: "created_at_asc",
      limit: 2,
    });

    expect(emblems.map(({ name }) => name)).toEqual(["Alpha", "Common"]);
    expect(nextEmblems.map(({ name }) => name)).toEqual(["Tank"]);
    expect(items.map(({ id }) => id)).toEqual([100, 101, 102, 103]);
    expect(attackItems.map(({ id }) => id)).toEqual([100, 101]);
    expect(latest?.id).toBe("rel_c");
    expect(latest?.patch_changes).toEqual([]);
    expect(byLabel?.id).toBe("rel_case");
    expect(latestStatistic?.id).toBe(102);
    expect(leaders.map(({ hero_name }) => hero_name)).toEqual(["Alpha", "Miya"]);
    expect(statistics.map(({ id }) => id)).toEqual([101, 103]);
  });

  test("paginates patch changes with stable string cursors", async () => {
    const firstPage = await listPatchChanges({
      patchReleaseId: "rel_a",
      sort: "created_at_desc",
      limit: 2,
    });
    const secondPage = await listPatchChanges({
      patchReleaseId: "rel_a",
      sort: "created_at_desc",
      limit: 2,
      cursor: { id: firstPage[1]!.id },
    });

    expect(firstPage.map(({ id }) => id)).toEqual(["ch_a3", "ch_a1"]);
    expect(secondPage.map(({ id }) => id)).toEqual(["ch_a2"]);
  });
});

describe("patch transactions and errors", () => {
  test("replaces changes transactionally and preserves existing change ids", async () => {
    const result = await upsertPatchSnapshot({
      label: "Session 42",
      version: "2.0",
      source: "updated-fixture",
      sourceUrl: null,
      publishedAt: null,
      capturedAt: new Date("2026-03-01T00:00:00.000Z"),
      notes: null,
      replaceChanges: true,
      changes: [
        {
          subjectType: "hero",
          subjectIdentifier: "Miya",
          changeType: "adjusted",
          summary: "Miya updated",
          excerpt: null,
        },
        {
          subjectType: "hero",
          subjectIdentifier: "Bruno",
          changeType: "buff",
          summary: "Bruno buffed",
          excerpt: null,
        },
      ],
    });

    expect(result.version).toBe("2.0");
    expect(result.source).toBe("updated-fixture");
    expect(result.patch_changes?.map(({ id }) => id)).toEqual([
      "ch_b1",
      expect.any(String),
    ]);
    expect(
      await prisma.patchChange.count({ where: { patch_release_id: "rel_b" } }),
    ).toBe(2);
  });

  test("rolls back all snapshot writes when a change fails", async () => {
    await createExplodeTrigger();

    try {
      await expect(
        upsertPatchSnapshot({
          label: "Session 41",
          source: "should-rollback",
          replaceChanges: true,
          changes: [
            {
              subjectType: "hero",
              subjectIdentifier: "Miya",
              changeType: "buff",
              summary: "should-not-commit",
              excerpt: null,
            },
            {
              subjectType: "system",
              subjectIdentifier: "Explode",
              changeType: "adjusted",
              summary: "trigger failure",
              excerpt: null,
            },
          ],
        }),
      ).rejects.toBeInstanceOf(DatabaseQueryError);

      const release = await prisma.patchRelease.findUnique({
        where: { label: "Session 41" },
      });
      const changes = await prisma.patchChange.findMany({
        where: { patch_release_id: "rel_a" },
        orderBy: { id: "asc" },
      });

      expect(release?.source).toBe("fixture");
      expect(changes).toHaveLength(3);
      expect(changes.find(({ id }) => id === "ch_a3")?.summary).toBe(
        "Miya buffed",
      );
      expect(
        changes.some(({ subject_identifier }) => subject_identifier === "Explode"),
      ).toBe(false);
    } finally {
      await dropExplodeTrigger();
    }
  });

  test("translates real unique conflicts without leaking database details", async () => {
    await expect(
      withDatabaseErrors(() =>
        prisma.patchRelease.create({
          data: {
            label: "Session 42",
            source: "duplicate",
          },
        }),
      ),
    ).rejects.toBeInstanceOf(DatabaseConflictError);
  });
});
