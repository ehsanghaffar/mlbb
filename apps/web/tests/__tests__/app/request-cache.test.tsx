import { beforeEach, describe, expect, it, jest } from "@jest/globals";

async function loadRequestCache() {
  return import("@/lib/server/data");
}

jest.mock("react", () => ({
  cache: (fn: () => unknown) => {
    let called = false;
    let result: unknown;

    return () => {
      if (!called) {
        called = true;
        result = fn();
      }

      return result;
    };
  },
}));

jest.mock("@mlbb/api-client", () => ({
  heroesApi: {
    list: jest.fn(),
  },
  homeApi: {
    getSummary: jest.fn(),
  },
  patchesApi: {
    getLatest: jest.fn(),
  },
  emblemsApi: {
    list: jest.fn(),
  },
}));

type ApiClientModule = typeof import("@mlbb/api-client");
const apiClient = jest.requireMock("@mlbb/api-client") as {
  heroesApi: {
    list: jest.MockedFunction<ApiClientModule["heroesApi"]["list"]>;
  };
  patchesApi: {
    getLatest: jest.MockedFunction<ApiClientModule["patchesApi"]["getLatest"]>;
  };
};

beforeEach(() => {
  jest.clearAllMocks();
  apiClient.heroesApi.list
    .mockResolvedValueOnce({
      items: [
        {
          hero_id: 1,
          hero_name: "Miya",
          img_src: "/miya.png",
          role: ["Marksman"],
          lane: ["Gold Lane"],
          speciality: ["Burst"],
          tier: "S",
          previous_tier: "A",
          score: 95,
        },
      ],
      nextCursor: "next-page",
    })
    .mockResolvedValueOnce({
      items: [
        {
          hero_id: 2,
          hero_name: "Ling",
          img_src: "/ling.png",
          role: ["Assassin"],
          lane: ["Jungle"],
          speciality: ["Charge"],
          tier: "A",
          previous_tier: "S",
          score: 90,
        },
      ],
      nextCursor: null,
    });
  apiClient.patchesApi.getLatest.mockResolvedValue(null);
});

describe("request-local data memoization", () => {
  it("deduplicates tier page and layout service reads", async () => {
    const { getTierPageData } = await loadRequestCache();

    const [pageData, layoutData] = await Promise.all([
      getTierPageData(),
      getTierPageData(),
    ]);

    expect(apiClient.heroesApi.list).toHaveBeenCalledTimes(2);
    expect(apiClient.heroesApi.list).toHaveBeenNthCalledWith(1, {
      limit: 200,
      sort: "score_desc",
      cursor: undefined,
    });
    expect(apiClient.heroesApi.list).toHaveBeenNthCalledWith(2, {
      limit: 200,
      sort: "score_desc",
      cursor: "next-page",
    });
    expect(apiClient.patchesApi.getLatest).toHaveBeenCalledTimes(1);
    expect(pageData.heroes).toHaveLength(2);
    expect(layoutData).toBe(pageData);
  });
});
