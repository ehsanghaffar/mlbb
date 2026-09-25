import { afterAll, beforeEach, describe, expect, test } from "@jest/globals";
import { prisma } from "../../../db/src/client.ts";
import {
  ApiConflictError,
  ApiDataAccessError,
  ApiValidationError,
} from "../../src/internal/errors.ts";
import { executeDatabaseOperation } from "../../src/internal/execution.ts";
import { withDatabaseErrors } from "../../../db/src/errors.ts";
import { emblemsApi } from "../../src/services/emblems.ts";
import { heroesApi } from "../../src/services/heroes.ts";
import { homeApi } from "../../src/services/home.ts";
import { itemsApi } from "../../src/services/items.ts";
import { patchesApi } from "../../src/services/patches.ts";
import { closeDatabase, seedDatabase } from "../../../db/tests/integration/fixtures.ts";

async function createExplodeTrigger(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE FUNCTION e9_api_fail_explode()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
      IF NEW."subject_identifier" = 'Explode' THEN
        RAISE EXCEPTION 'e9 api sentinel failure';
      END IF;
      RETURN NEW;
    END;
    $$
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TRIGGER e9_api_fail_explode_trigger
    BEFORE INSERT ON "PatchChange"
    FOR EACH ROW
    EXECUTE FUNCTION e9_api_fail_explode()
  `);
}

async function dropExplodeTrigger(): Promise<void> {
  await prisma.$executeRawUnsafe(
    'DROP TRIGGER IF EXISTS e9_api_fail_explode_trigger ON "PatchChange"',
  );
  await prisma.$executeRawUnsafe(
    "DROP FUNCTION IF EXISTS e9_api_fail_explode()",
  );
}

beforeEach(async () => {
  await seedDatabase();
});

afterAll(async () => {
  await dropExplodeTrigger();
  await closeDatabase();
});

describe("api-client PostgreSQL integration", () => {
  test("maps hero records, relations, and stable cursor pages", async () => {
    const firstPage = await heroesApi.list({
      sort: "score_desc",
      limit: 2,
    });
    const secondPage = await heroesApi.list({
      sort: "score_desc",
      limit: 2,
      cursor: firstPage.nextCursor ?? undefined,
    });
    const detail = await heroesApi.getByName({ hero: "  MIYA " });

    expect(firstPage.items.map(({ hero_id }) => hero_id)).toEqual([2, 1]);
    expect(secondPage.items.map(({ hero_id }) => hero_id)).toEqual([3, 4]);
    expect(new Set([...firstPage.items, ...secondPage.items].map(({ hero_id }) => hero_id)).size).toBe(4);
    expect(detail).toMatchObject({
      id: 1,
      hero_name: "Miya",
      previous_tier: "S",
      role: ["Marksman", "Tank"],
      lane: ["Gold Lane", "Roam"],
    });
    expect(detail?.counters).toHaveLength(1);
    expect(detail?.weakAgainst).toHaveLength(2);
    expect(detail?.synergies).toHaveLength(2);
    expect(detail?.statistics.at(0)?.created_at).toBe(
      "2026-01-05T00:00:00.000Z",
    );
    expect(detail?.skills.at(1)?.skill_scaling?.base_damage).toEqual([10, 20]);
    expect(detail?.insight).toEqual({ type: "strong", nested: { value: null } });
  });

  test("normalizes batch names and returns missing names", async () => {
    const result = await heroesApi.getBatch({
      names: [" miya ", "ALPHA", "missing", "alpha"],
    });

    expect(result.heroes.map(({ hero_name }) => hero_name)).toEqual([
      "Alpha",
      "Miya",
    ]);
    expect(result.missingNames).toEqual(["missing"]);
    expect(await heroesApi.getByName({ hero: "does-not-exist" })).toBeNull();
  });

  test("maps catalog JSON and validates public inputs before querying", async () => {
    const emblems = await emblemsApi.list({ search: "common" });
    const items = await itemsApi.list({ limit: 20 });
    const home = await homeApi.getSummary({ rankId: 1, timeframeId: 1 });

    expect(emblems.items.at(0)?.attributes).toEqual([
      { label: "hp", value: "275" },
      { label: "regen", value: "12" },
    ]);
    expect(items.items.find(({ id }) => id === 102)?.tags).toBe("magic,defense");
    expect(home.topTierHeroes.map(({ hero_name }) => hero_name)).toEqual([
      "Alpha",
      "Miya",
      "Bruno",
    ]);
    expect(home.topHeroesByPickRate.at(0)?.hero_name).toBe("Alpha");

    await expect(heroesApi.list({ limit: 0 })).rejects.toBeInstanceOf(
      ApiValidationError,
    );
    await expect(
      patchesApi.upsertSnapshot({
        label: "Session 43",
        source: "fixture",
        replaceChanges: false,
        changes: [],
        unexpected: true,
      } as never),
    ).rejects.toBeInstanceOf(ApiValidationError);
    await expect(
      executeDatabaseOperation(() =>
        withDatabaseErrors(() =>
          prisma.patchRelease.create({
            data: { label: "Session 42", source: "duplicate" },
          }),
        ),
      ),
    ).rejects.toBeInstanceOf(ApiConflictError);
  });

  test("translates database failures and rolls back failed snapshots", async () => {
    await createExplodeTrigger();

    try {
      await expect(
        patchesApi.upsertSnapshot({
          label: "Session 41",
          source: "should-rollback",
          replaceChanges: true,
          changes: [
            {
              subjectType: "hero",
              subjectIdentifier: "Miya",
              changeType: "buff",
              summary: "not committed",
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
      ).rejects.toBeInstanceOf(ApiDataAccessError);

      const release = await prisma.patchRelease.findUnique({
        where: { label: "Session 41" },
      });
      const changes = await prisma.patchChange.findMany({
        where: { patch_release_id: "rel_a" },
      });

      expect(release?.source).toBe("fixture");
      expect(changes).toHaveLength(3);
      expect(changes.find(({ id }) => id === "ch_a3")?.summary).toBe(
        "Miya buffed",
      );
    } finally {
      await dropExplodeTrigger();
    }
  });
});
