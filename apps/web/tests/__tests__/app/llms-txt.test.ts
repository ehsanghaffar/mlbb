import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("@mlbb/shared/blog", () => ({
  getAllPosts: jest.fn(),
}));

type BlogModule = typeof import("@mlbb/shared/blog");
const blog = jest.requireMock("@mlbb/shared/blog") as {
  getAllPosts: jest.MockedFunction<BlogModule["getAllPosts"]>;
};

async function loadRoute() {
  return import("@/app/llms.txt/route");
}

class TestResponse {
  readonly status = 200;
  readonly headers: { get: (name: string) => string | null };

  constructor(
    private readonly body: string,
    init: { headers?: Record<string, string> } = {},
  ) {
    this.headers = {
      get: (name) =>
        Object.entries(init.headers ?? {}).find(
          ([key]) => key.toLowerCase() === name.toLowerCase(),
        )?.[1] ?? null,
    };
  }

  async text() {
    return this.body;
  }
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.defineProperty(globalThis, "Response", {
    configurable: true,
    value: TestResponse,
  });
  blog.getAllPosts.mockResolvedValue([
    {
      title: "Counter [Guide]",
      slug: "counter-tigreal",
      excerpt: "Matchup advice for the draft phase.",
      author: { name: "Writer", role: "Editor", image: "" },
      date: "2026-09-01",
      category: "Guides",
      tags: [],
      image: "",
      published: true,
      readingTime: "4 min",
    },
  ]);
});

describe("llms.txt route", () => {
  it("returns a structured Markdown guide to the public site features", async () => {
    const { GET } = await loadRoute();
    const response = await GET();
    const content = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/markdown; charset=utf-8",
    );

    for (const route of [
      "https://mlbbhub.ir/",
      "https://mlbbhub.ir/hero-tier",
      "https://mlbbhub.ir/heroes",
      "https://mlbbhub.ir/counter-pick",
      "https://mlbbhub.ir/emblem",
      "https://mlbbhub.ir/ai-chat",
      "https://mlbbhub.ir/blog",
      "https://mlbbhub.ir/sitemap.xml",
      "https://mlbbhub.ir/robots.txt",
    ]) {
      expect(content).toContain(route);
    }

    expect(content).toContain("/heroes/{hero_name}");
    expect(content).toContain("snapshot");
    expect(content).toContain("https://mlbbhub.ir/blog/counter-tigreal");
    expect(content).toContain("[Counter \\[Guide\\]]");
    expect(blog.getAllPosts).toHaveBeenCalledWith({ published: true });
  });
});
