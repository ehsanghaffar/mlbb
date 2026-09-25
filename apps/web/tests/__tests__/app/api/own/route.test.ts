import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { NextRequest } from "next/server";
import type {
  HeroDetailDto,
  HeroSummaryDto,
  HomeSummaryDto,
} from "@mlbb/api-client/contracts";

jest.mock("@mlbb/api-client", () => {
  class MockApiError extends Error {
    constructor(
      readonly code: string,
      message: string,
      readonly issues: { path: string; message: string }[] = [],
    ) {
      super(message);
    }
  }

  class MockApiValidationError extends MockApiError {
    constructor(message = "Request validation failed", issues: { path: string; message: string }[] = []) {
      super("VALIDATION_ERROR", message, issues);
    }
  }

  class MockApiNotFoundError extends MockApiError {
    constructor(message = "The requested resource was not found") {
      super("NOT_FOUND", message);
    }
  }

  class MockApiConflictError extends MockApiError {
    constructor(message = "The request conflicts with the current resource state") {
      super("CONFLICT", message);
    }
  }

  class MockApiDataAccessError extends MockApiError {
    constructor(message = "The requested data could not be accessed") {
      super("DATA_ACCESS_ERROR", message);
    }
  }

  return {
    ApiValidationError: MockApiValidationError,
    ApiNotFoundError: MockApiNotFoundError,
    ApiConflictError: MockApiConflictError,
    ApiDataAccessError: MockApiDataAccessError,
    homeApi: { getSummary: jest.fn() },
    heroesApi: {
      list: jest.fn(),
      getByName: jest.fn(),
      getBatch: jest.fn(),
    },
    patchesApi: { getLatest: jest.fn() },
  };
});

type ApiClientModule = typeof import("@mlbb/api-client");
const apiClient = jest.requireMock("@mlbb/api-client") as {
  homeApi: {
    getSummary: jest.MockedFunction<ApiClientModule["homeApi"]["getSummary"]>;
  };
  heroesApi: {
    list: jest.MockedFunction<ApiClientModule["heroesApi"]["list"]>;
    getByName: jest.MockedFunction<ApiClientModule["heroesApi"]["getByName"]>;
    getBatch: jest.MockedFunction<ApiClientModule["heroesApi"]["getBatch"]>;
  };
  patchesApi: {
    getLatest: jest.MockedFunction<ApiClientModule["patchesApi"]["getLatest"]>;
  };
};

const home: HomeSummaryDto = {
  topHeroesByPickRate: [],
  topHeroesByWinRate: [],
  topItems: [],
  latestPosts: [],
  topTierHeroes: [],
  currentMetaHeroes: [],
  latestPatch: null,
  recommendedHero: null,
  recommendedItem: null,
};

const summary: HeroSummaryDto = {
  hero_id: 1,
  hero_name: "Miya",
  img_src: "/miya.png",
  role: ["Marksman"],
  lane: ["Gold Lane"],
  speciality: ["Burst"],
  tier: "S",
  previous_tier: "A",
  score: 95,
};

const hero = {
  id: 1,
  hero_name: "Miya",
  channel_id: 1,
  img_src: "/miya.png",
  role: ["Marksman"],
  lane: ["Gold Lane"],
  speciality: ["Burst"],
  tier: "S",
  previous_tier: "A",
  score: 95,
  statistics: [],
  counters: [],
  weakAgainst: [],
  synergies: [],
  skills: [],
  extraSkills: [],
  ranks: [],
  discussionPosts: [],
  relatedHeroes: [],
  guides: [],
  primary_role: "Marksman",
  ban_rate: null,
  contested: null,
  lore: null,
  region: null,
  releaseDate: null,
  priceGold: null,
  priceDiamond: null,
  damageType: null,
  basicAttackType: null,
  skillResource: null,
  baseStats: null,
  ratings: null,
  statsLevel15: null,
  statsGrowth: null,
  tierScore: 95,
  tierBanRate: null,
  insight: null,
  statisticsUpdatedAt: null,
} satisfies HeroDetailDto;

beforeEach(() => {
  jest.clearAllMocks();
  apiClient.homeApi.getSummary.mockResolvedValue(home);
  apiClient.heroesApi.list.mockResolvedValue({
    items: [summary],
    nextCursor: null,
  });
  apiClient.patchesApi.getLatest.mockResolvedValue(null);
  apiClient.heroesApi.getByName.mockResolvedValue(hero);
  apiClient.heroesApi.getBatch.mockResolvedValue({
    heroes: [hero],
    missingNames: [],
  });
});

describe("own API compatibility routes", () => {
  it("preserves the home success envelope", async () => {
    const { GET } = await import("@/app/api/own/home/route");
    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toMatchObject({
      success: true,
      message: "Fetched from own API",
      data: home,
    });
  });

  it("preserves the tier success envelope", async () => {
    const { GET } = await import("@/app/api/own/tier/route");
    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
    expect(payload.data.heroes).toHaveLength(1);
  });

  it("preserves case-insensitive hero lookup and uses 404 when absent", async () => {
    const { GET } = await import("@/app/api/own/heroes/[hero]/route");
    const found = await GET(new NextRequest("http://localhost"), {
      params: Promise.resolve({ hero: "miya" }),
    });
    apiClient.heroesApi.getByName.mockResolvedValueOnce(null);
    const missing = await GET(new NextRequest("http://localhost"), {
      params: Promise.resolve({ hero: "missing" }),
    });

    expect(found.status).toBe(200);
    expect((await found.json()).data.hero_name).toBe("Miya");
    expect(apiClient.heroesApi.getByName).toHaveBeenCalledWith({ hero: "miya" });
    expect(missing.status).toBe(404);
  });

  it("preserves the batch count shape and shared 50-name limit", async () => {
    const { GET } = await import("@/app/api/own/heroes-batch/route");
    const success = await GET(
      new NextRequest(
        "http://localhost/api/own/heroes-batch?ids=miya,ling",
      ),
    );
    const successPayload = await success.json();
    const names = Array.from({ length: 51 }, (_, index) => `hero-${index}`);
    const invalid = await GET(
      new NextRequest(
        `http://localhost/api/own/heroes-batch?ids=${names.join(",")}`,
      ),
    );

    expect(success.status).toBe(200);
    expect(successPayload.data.count).toBe(1);
    expect(invalid.status).toBe(400);
  });
});
