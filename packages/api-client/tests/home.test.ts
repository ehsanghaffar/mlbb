import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { HeroSummaryDto } from "../src/contracts/heroes.ts";
import type { PatchSummaryDto } from "../src/contracts/patches.ts";
import { ApiValidationError } from "../src/internal/errors.ts";
import { heroesApi } from "../src/services/heroes.ts";
import { homeApi } from "../src/services/home.ts";
import { patchesApi } from "../src/services/patches.ts";
import { statisticsApi } from "../src/services/statistics.ts";
import { createHeroSummary } from "./fixtures/heroes.ts";

jest.mock("../src/services/heroes.ts", () => ({
  heroesApi: {
    list: jest.fn(),
  },
}));

jest.mock("../src/services/patches.ts", () => ({
  patchesApi: {
    getLatest: jest.fn(),
  },
}));

jest.mock("../src/services/statistics.ts", () => ({
  statisticsApi: {
    getLeaders: jest.fn(),
  },
}));

const listHeroesMock = jest.mocked(heroesApi.list);
const getLatestPatchMock = jest.mocked(patchesApi.getLatest);
const getLeadersMock = jest.mocked(statisticsApi.getLeaders);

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

beforeEach(() => {
  jest.resetAllMocks();
  listHeroesMock.mockResolvedValue({
    items: [
      mapSummary(createHeroSummary()),
      mapSummary(createHeroSummary({ id: 2, hero_name: "Claude", tier: "SS" })),
    ],
    nextCursor: null,
  });
  getLatestPatchMock.mockResolvedValue(latestPatch);
  getLeadersMock.mockResolvedValue([]);
});

function mapSummary(
  record: ReturnType<typeof createHeroSummary>,
): HeroSummaryDto {
  return {
    hero_id: record.id,
    hero_name: record.hero_name,
    img_src: record.img_src,
    role: ["Marksman"],
    lane: ["Gold Lane"],
    speciality: ["Burst"],
    tier: record.tier as "S" | "SS",
    previous_tier: null,
    score: record.score,
  };
}

describe("homeApi", () => {
  it("returns empty leaderboards when statistic scope is omitted", async () => {
    const result = await homeApi.getSummary();

    expect(getLeadersMock).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      topHeroesByPickRate: [],
      topHeroesByWinRate: [],
      topItems: [],
      latestPosts: [],
      currentMetaHeroes: [],
      latestPatch,
      recommendedHero: null,
      recommendedItem: null,
    });
    expect(result.topTierHeroes.map((hero) => hero.hero_name)).toEqual([
      "Miya",
      "Claude",
    ]);
  });

  it("requires rank and timeframe scope together", async () => {
    await expect(homeApi.getSummary({ rankId: 1 })).rejects.toBeInstanceOf(
      ApiValidationError,
    );
    expect(listHeroesMock).not.toHaveBeenCalled();
    expect(getLeadersMock).not.toHaveBeenCalled();
  });

  it("reads exactly two bounded leaderboards for explicit scope", async () => {
    getLeadersMock
      .mockResolvedValueOnce([
        {
          hero_id: 1,
          hero_name: "Miya",
          img_src: "/miya.png",
          pick_rate: 30,
          win_rate: 60,
        },
      ])
      .mockResolvedValueOnce([
        {
          hero_id: 2,
          hero_name: "Claude",
          img_src: "/claude.png",
          pick_rate: 20,
          win_rate: 70,
        },
      ]);

    const result = await homeApi.getSummary({ rankId: 1, timeframeId: 2 });

    expect(getLeadersMock).toHaveBeenCalledTimes(2);
    expect(getLeadersMock).toHaveBeenNthCalledWith(1, {
      rankId: 1,
      timeframeId: 2,
      metric: "pick_rate",
      limit: 6,
    });
    expect(getLeadersMock).toHaveBeenNthCalledWith(2, {
      rankId: 1,
      timeframeId: 2,
      metric: "win_rate",
      limit: 6,
    });
    expect(result.topHeroesByPickRate[0]?.hero_name).toBe("Miya");
    expect(result.topHeroesByWinRate[0]?.hero_name).toBe("Claude");
  });
});
