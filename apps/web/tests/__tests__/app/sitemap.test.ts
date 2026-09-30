import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { HeroSummaryDto } from "@mlbb/api-client/contracts";
import type { BlogPostMetadata } from "@mlbb/shared/blog";
async function loadSitemap() {
  return (await import("@/app/sitemap")).default;
}

jest.mock("@mlbb/api-client", () => ({
  heroesApi: {
    list: jest.fn(),
  },
}));

jest.mock("@mlbb/shared/blog", () => ({
  getAllPosts: jest.fn(),
}));

type ApiClientModule = typeof import("@mlbb/api-client");
const apiClient = jest.requireMock("@mlbb/api-client") as {
  heroesApi: {
    list: jest.MockedFunction<ApiClientModule["heroesApi"]["list"]>;
  };
};

type BlogModule = typeof import("@mlbb/shared/blog");
const blog = jest.requireMock("@mlbb/shared/blog") as {
  getAllPosts: jest.MockedFunction<BlogModule["getAllPosts"]>;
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

function createPost(slug: string, date: string): BlogPostMetadata {
  return {
    title: `Guide: ${slug}`,
    slug,
    excerpt: `A guide to ${slug}`,
    author: { name: "Author", role: "Writer", image: "/author.png" },
    date,
    category: "Guides",
    tags: [],
    image: "/guide.png",
    featured: false,
    published: true,
    readingTime: "5 min",
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  blog.getAllPosts.mockResolvedValue([]);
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

  it("includes published article slugs without inventing modification dates", async () => {
    const sitemap = await loadSitemap();
    apiClient.heroesApi.list.mockResolvedValue({ items: [], nextCursor: null });
    blog.getAllPosts.mockResolvedValue([
      createPost("hero-guide", "2026-07-28"),
      createPost("counter-guide", "2026-06-12"),
    ]);

    const entries = await sitemap();
    const articleEntries = entries.filter((entry) =>
      entry.url.includes("/blog/"),
    );

    expect(blog.getAllPosts).toHaveBeenCalledWith({ published: true });
    expect(articleEntries.map((entry) => entry.url)).toEqual([
      "https://mlbbhub.ir/blog/hero-guide",
      "https://mlbbhub.ir/blog/counter-guide",
    ]);
    expect(articleEntries.every((entry) => entry.lastModified === undefined)).toBe(
      true,
    );
    expect(entries.some((entry) => entry.url.endsWith("/blog/1"))).toBe(false);
    expect(
      entries
        .filter((entry) => !entry.url.includes("/blog/"))
        .every((entry) => entry.lastModified === undefined),
    ).toBe(true);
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
    expect(blog.getAllPosts).toHaveBeenCalledWith({ published: true });
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
