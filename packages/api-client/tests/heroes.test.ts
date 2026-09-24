import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DatabaseQueryError } from "@mlbb/db/errors";
import {
  findCounterOptions,
  findHeroByName,
  findHeroMatchups,
  findHeroesByNames,
  listHeroes,
} from "@mlbb/db/queries/heroes";
import type {
  HeroCounterOptionRecord,
  HeroMatchupRecord,
} from "@mlbb/db/queries/types";
import type {
  PatchChangeDto,
  PatchSummaryDto,
} from "../src/contracts/patches.ts";
import { encodeCursor } from "../src/internal/cursor.ts";
import {
  ApiDataAccessError,
  ApiValidationError,
} from "../src/internal/errors.ts";
import { heroesApi } from "../src/services/heroes.ts";
import { patchesApi } from "../src/services/patches.ts";
import { createHeroDetail, createHeroSummary } from "./fixtures/heroes.ts";

jest.mock("@mlbb/db/queries/heroes", () => ({
  listHeroes: jest.fn(),
  findHeroByName: jest.fn(),
  findHeroesByNames: jest.fn(),
  findHeroMatchups: jest.fn(),
  findCounterOptions: jest.fn(),
}));

jest.mock("../src/services/patches.ts", () => ({
  patchesApi: {
    getLatest: jest.fn(),
    listChanges: jest.fn(),
  },
}));

const listHeroesMock = jest.mocked(listHeroes);
const findHeroByNameMock = jest.mocked(findHeroByName);
const findHeroesByNamesMock = jest.mocked(findHeroesByNames);
const findHeroMatchupsMock = jest.mocked(findHeroMatchups);
const findCounterOptionsMock = jest.mocked(findCounterOptions);
const getLatestPatchMock = jest.mocked(patchesApi.getLatest);
const listPatchChangesMock = jest.mocked(patchesApi.listChanges);

const latestPatch: PatchSummaryDto = {
  id: "patch-1",
  label: "Patch 1.0",
  version: "1.0",
  source: "test",
  source_url: null,
  published_at: "2026-01-01T00:00:00.000Z",
  captured_at: "2026-01-02T00:00:00.000Z",
  notes: null,
};

const patchChange: PatchChangeDto = {
  id: "change-1",
  patch_release_id: "patch-1",
  subject_type: "hero",
  subject_identifier: "Miya",
  change_type: "buff",
  summary: "Miya was buffed.",
  excerpt: null,
  created_at: "2026-01-01T12:00:00.000Z",
};

function createMatchup(
  overrides: Partial<HeroMatchupRecord> = {},
): HeroMatchupRecord {
  return {
    id: 10,
    related_hero_id: 2,
    hero_name: "Claude",
    img_src: "/claude.png",
    role: ["Tank"],
    lane: ["Roam"],
    speciality: ["Guard"],
    weighted_score: 80,
    tier: "A",
    ...overrides,
  };
}

function createCounterOption(): HeroCounterOptionRecord {
  return {
    ...createHeroSummary({ id: 1, hero_name: "Miya" }),
    counters: [
      {
        id: 10,
        related_hero_id: 2,
        hero_name: "Claude",
        img_src: "/claude.png",
        role: ["Tank"],
        lane: ["Roam"],
        speciality: ["Guard"],
        weighted_score: 80,
        tier: "A",
      },
    ],
  };
}

beforeEach(() => {
  jest.resetAllMocks();
  listHeroesMock.mockResolvedValue([]);
  findHeroByNameMock.mockResolvedValue(null);
  findHeroesByNamesMock.mockResolvedValue({ records: [], missingNames: [] });
  findHeroMatchupsMock.mockResolvedValue([]);
  findCounterOptionsMock.mockResolvedValue([]);
  getLatestPatchMock.mockResolvedValue(null);
  listPatchChangesMock.mockResolvedValue({ items: [], nextCursor: null });
});

describe("heroesApi", () => {
  it("validates list input before querying", async () => {
    await expect(
      heroesApi.list({ sort: "unknown", limit: 0 } as never),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(listHeroesMock).not.toHaveBeenCalled();
  });

  it("maps a stable hero page and decodes its incoming cursor", async () => {
    listHeroesMock.mockResolvedValue([
      createHeroSummary(),
      createHeroSummary({ id: 2, hero_name: "Claude" }),
    ]);

    const result = await heroesApi.list({
      search: "  Miya  ",
      roles: ["Marksman"],
      lanes: ["Gold Lane"],
      tiers: ["S"],
      sort: "score_desc",
      cursor: encodeCursor({ id: 10 }),
      limit: 2,
    });

    expect(listHeroesMock).toHaveBeenCalledWith({
      search: "Miya",
      roles: ["Marksman"],
      lanes: ["Gold Lane"],
      tiers: ["S"],
      sort: "score_desc",
      cursor: { id: 10 },
      limit: 2,
    });
    expect(result.items.map((hero) => hero.hero_name)).toEqual([
      "Miya",
      "Claude",
    ]);
    expect(result.nextCursor).toBe(encodeCursor({ id: 2 }));
  });

  it("returns a mapped detail or null", async () => {
    findHeroByNameMock.mockResolvedValue(createHeroDetail());

    const result = await heroesApi.getByName({ hero: "  miya " });

    expect(findHeroByNameMock).toHaveBeenCalledWith("miya");
    expect(result).toMatchObject({
      hero_name: "Miya",
      statistics: [
        {
          hero_id: 1,
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
    });
  });

  it("composes hero page data through patch reads", async () => {
    findHeroByNameMock.mockResolvedValue(createHeroDetail());
    getLatestPatchMock.mockResolvedValue(latestPatch);
    listPatchChangesMock.mockResolvedValue({
      items: [patchChange],
      nextCursor: null,
    });

    const result = await heroesApi.getPageData({ hero: "Miya" });

    expect(getLatestPatchMock).toHaveBeenCalledWith();
    expect(listPatchChangesMock).toHaveBeenCalledWith({
      patchReleaseId: "patch-1",
      subjectType: "hero",
      subjectIdentifier: "Miya",
    });
    expect(result).toMatchObject({
      hero: { hero_name: "Miya" },
      latestPatch,
      patchChanges: [patchChange],
    });
  });

  it("does not attach historical changes when no latest patch exists", async () => {
    findHeroByNameMock.mockResolvedValue(createHeroDetail());
    getLatestPatchMock.mockResolvedValue(null);

    const result = await heroesApi.getPageData({ hero: "Miya" });

    expect(result).toMatchObject({
      hero: { hero_name: "Miya" },
      latestPatch: null,
      patchChanges: [],
    });
    expect(listPatchChangesMock).not.toHaveBeenCalled();
  });

  it("does not read patch data for a missing hero", async () => {
    const result = await heroesApi.getPageData({ hero: "Missing" });

    expect(result).toEqual({
      hero: null,
      latestPatch: null,
      patchChanges: [],
    });
    expect(getLatestPatchMock).not.toHaveBeenCalled();
    expect(listPatchChangesMock).not.toHaveBeenCalled();
  });

  it("deduplicates a batch and calls the database once", async () => {
    findHeroesByNamesMock.mockResolvedValue({
      records: [createHeroDetail()],
      missingNames: ["faded"],
    });

    const result = await heroesApi.getBatch({
      names: ["  Miya ", "miya", "Claude"],
    });

    expect(findHeroesByNamesMock).toHaveBeenCalledTimes(1);
    expect(findHeroesByNamesMock).toHaveBeenCalledWith(["miya", "claude"]);
    expect(findHeroByNameMock).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      heroes: [{ hero_name: "Miya" }],
      missingNames: ["faded"],
    });
  });

  it("rejects oversized batches before querying", async () => {
    await expect(
      heroesApi.getBatch({
        names: Array.from({ length: 51 }, (_, index) => `Hero ${index}`),
      }),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(findHeroesByNamesMock).not.toHaveBeenCalled();
  });

  it("maps counter options while preserving weak-against semantics", async () => {
    findCounterOptionsMock.mockResolvedValue([createCounterOption()]);

    const result = await heroesApi.getCounterOptions({ limit: 10 });

    expect(findCounterOptionsMock).toHaveBeenCalledWith(10);
    expect(result[0]?.counters[0]?.type).toBe("weak_against");
  });

  it("uses raw relation ids for matchup cursors", async () => {
    findHeroMatchupsMock.mockResolvedValue([
      createMatchup(),
      createMatchup({
        id: 20,
        related_hero_id: 3,
        hero_name: "Miya",
      }),
    ]);

    const result = await heroesApi.getMatchups({
      heroName: "Claude",
      relationType: "weak_against",
      sort: "score_desc",
      cursor: encodeCursor({ id: 5 }),
      limit: 2,
    });

    expect(findHeroMatchupsMock).toHaveBeenCalledWith({
      heroName: "Claude",
      relationType: "weak_against",
      sort: "score_desc",
      cursor: { id: 5 },
      limit: 2,
    });
    expect(result.items.map((matchup) => matchup.id)).toEqual([2, 3]);
    expect(result.nextCursor).toBe(encodeCursor({ id: 20 }));
  });

  it("rejects a cursor from the wrong id domain", async () => {
    await expect(
      heroesApi.getMatchups({
        heroName: "Claude",
        relationType: "counters",
        cursor: encodeCursor({ id: "wrong-domain" }),
      }),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(findHeroMatchupsMock).not.toHaveBeenCalled();
  });

  it("translates database failures", async () => {
    listHeroesMock.mockRejectedValue(new DatabaseQueryError("raw SQL"));

    await expect(heroesApi.list()).rejects.toBeInstanceOf(ApiDataAccessError);
  });
});
