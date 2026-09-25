import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { HeroSummaryDto } from "@mlbb/api-client/contracts";
async function loadSitemap() {
  return (await import("@/app/sitemap")).default;
}

jest.mock("@mlbb/api-client", () => ({
  heroesApi: {
    list: jest.fn(),
  },
}));

type ApiClientModule = typeof import("@mlbb/api-client");
const apiClient = jest.requireMock("@mlbb/api-client") as {
  heroesApi: {
    list: jest.MockedFunction<ApiClientModule["heroesApi"]["list"]>;
  };
};

function createHero(heroId: number, heroName: string): HeroSummaryDto {
  return {
    hero_id: heroId,
    hero_name: heroName,
    img_src: `/${heroName.toLowerCase()}.png`,
    role: ["Marksman"],
    lane: ["Gold Lane"],
    speciality: ["Burst"],
    tier: "S",
    previous_tier: "A",
    score: 100 - heroId,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("sitemap hero enumeration", () => {
  it("retrieves every hero-list cursor page", async () => {
    const sitemap = await loadSitemap();
    apiClient.heroesApi.list
      .mockResolvedValueOnce({
        items: [createHero(1, "Miya")],
        nextCursor: "next-page",
      })
      .mockResolvedValueOnce({
        items: [createHero(2, "Ling")],
        nextCursor: null,
      });

    const entries = await sitemap();
    const heroEntries = entries.filter((entry) =>
      entry.url.includes("/heroes/"),
    );

    expect(apiClient.heroesApi.list).toHaveBeenNthCalledWith(1, {
      limit: 200,
      sort: "name_asc",
      cursor: undefined,
    });
    expect(apiClient.heroesApi.list).toHaveBeenNthCalledWith(2, {
      limit: 200,
      sort: "name_asc",
      cursor: "next-page",
    });
    expect(heroEntries.map((entry) => entry.url)).toEqual([
      "https://mlbbhub.ir/heroes/Miya",
      "https://mlbbhub.ir/heroes/Ling",
    ]);
  });

  it("preserves static and blog entries when hero retrieval fails", async () => {
    const sitemap = await loadSitemap();
    const error = jest
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    apiClient.heroesApi.list.mockRejectedValue(
      new Error("database unavailable"),
    );

    const entries = await sitemap();

    expect(entries.some((entry) => entry.url === "https://mlbbhub.ir/")).toBe(
      true,
    );
    expect(entries.some((entry) => entry.url.endsWith("/blog/1"))).toBe(true);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
