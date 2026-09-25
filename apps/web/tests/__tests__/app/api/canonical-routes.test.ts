import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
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

const originalNodeEnv = process.env.NODE_ENV;

function setNodeEnv(value: string): void {
  Object.defineProperty(process.env, "NODE_ENV", {
    value,
    configurable: true,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  setNodeEnv("test");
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

afterEach(() => {
  setNodeEnv(originalNodeEnv ?? "test");
});

describe("canonical read routes", () => {
  it("validates and forwards home statistic scope", async () => {
    const { GET } = await import("@/app/api/mlbb/home/route");
    const response = await GET(
      new NextRequest("http://localhost/api/mlbb/home?rankId=1&timeframeId=2"),
    );

    expect(response.status).toBe(200);
    expect((await response.json()).message).toBe("Fetched from own API");
    expect(apiClient.homeApi.getSummary).toHaveBeenCalledWith({
      rankId: 1,
      timeframeId: 2,
    });
  });

  it("rejects incomplete home scope with a safe 400", async () => {
    const { GET } = await import("@/app/api/mlbb/home/route");
    const response = await GET(
      new NextRequest("http://localhost/api/mlbb/home?rankId=1"),
    );
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.code).toBe("VALIDATION_ERROR");
    expect(apiClient.homeApi.getSummary).not.toHaveBeenCalled();
  });

  it("returns every tier cursor page", async () => {
    apiClient.heroesApi.list
      .mockResolvedValueOnce({ items: [summary], nextCursor: "next-page" })
      .mockResolvedValueOnce({
        items: [{ ...summary, hero_id: 2, hero_name: "Ling" }],
        nextCursor: null,
      });
    const { GET } = await import("@/app/api/mlbb/tier/route");
    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.heroes).toHaveLength(2);
    expect(apiClient.heroesApi.list).toHaveBeenCalledTimes(2);
  });

  it("returns hero details and maps a missing hero to 404", async () => {
    const { GET } = await import("@/app/api/mlbb/heroes/[hero]/route");
    const found = await GET(new NextRequest("http://localhost"), {
      params: Promise.resolve({ hero: "miya" }),
    });
    apiClient.heroesApi.getByName.mockResolvedValueOnce(null);
    const missing = await GET(new NextRequest("http://localhost"), {
      params: Promise.resolve({ hero: "missing" }),
    });

    expect(found.status).toBe(200);
    const foundPayload = await found.json();
    expect(foundPayload.message).toBe("Fetched from own API");
    expect(foundPayload.data.hero_name).toBe("Miya");
    expect(missing.status).toBe(404);
  });

  it("returns canonical batch counts and missing-name totals", async () => {
    apiClient.heroesApi.getBatch.mockResolvedValueOnce({
      heroes: [hero],
      missingNames: ["missing"],
    });
    const { GET } = await import("@/app/api/mlbb/heroes-batch/route");
    const response = await GET(
      new NextRequest(
        "http://localhost/api/mlbb/heroes-batch?ids=miya,missing",
      ),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data).toMatchObject({ count: 1, failed: 1 });
  });

  it("caps canonical batch requests at 50 names", async () => {
    const { GET } = await import("@/app/api/mlbb/heroes-batch/route");
    const names = Array.from({ length: 51 }, (_, index) => `hero-${index}`);
    const response = await GET(
      new NextRequest(`http://localhost/api/mlbb/heroes-batch?ids=${names.join(",")}`),
    );

    expect(response.status).toBe(400);
    expect(apiClient.heroesApi.getBatch).not.toHaveBeenCalled();
  });
});

describe("cron read routes", () => {
  it("retains bearer authorization behavior in production", async () => {
    setNodeEnv("production");
    const { GET } = await import("@/app/api/cron/refresh-home/route");
    const unauthorized = await GET(new NextRequest("http://localhost"));
    const authorized = await GET(
      new NextRequest("http://localhost", {
        headers: { authorization: "Bearer any-token" },
      }),
    );

    expect(unauthorized.status).toBe(401);
    expect(authorized.status).toBe(200);
  });

  it("reads tier data through the cron transport", async () => {
    const { GET } = await import("@/app/api/cron/refresh-tier/route");
    const response = await GET(new NextRequest("http://localhost"));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.message).toBe("Tier data read completed");
    expect(apiClient.heroesApi.list).toHaveBeenCalledTimes(1);
    expect(apiClient.patchesApi.getLatest).toHaveBeenCalledTimes(1);
  });

  it("does not expose service failures from cron reads", async () => {
    const logged = jest.spyOn(console, "error").mockImplementation(() => undefined);
    apiClient.homeApi.getSummary.mockRejectedValueOnce(
      new Error("raw database credentials"),
    );
    const { GET } = await import("@/app/api/cron/refresh-home/route");
    const response = await GET(new NextRequest("http://localhost"));
    const body = JSON.stringify(await response.json());

    expect(response.status).toBe(500);
    expect(body).not.toContain("raw database");
    expect(logged).toHaveBeenCalled();
    logged.mockRestore();
  });

  it("reports partial scheduled reads without claiming cache invalidation", async () => {
    apiClient.homeApi.getSummary.mockRejectedValueOnce(new Error("home read failed"));
    const { GET } = await import("@/app/api/cron/refresh-all/route");
    const response = await GET(new NextRequest("http://localhost"));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.message).toBe("Scheduled reads completed");
    expect(payload.data.completed).toEqual(["tier-list"]);
    expect(payload.data.errors[0].error).toBe("Home data read failed");
  });
});
