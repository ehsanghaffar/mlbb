import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { BlogPost } from "@mlbb/shared/blog";

async function loadBlogPostPage() {
  return import("@/app/blog/[slug]/page");
}

jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

jest.mock("@mlbb/shared/blog", () => ({
  getPostBySlug: jest.fn(),
  getRelatedPosts: jest.fn(),
}));

type BlogModule = typeof import("@mlbb/shared/blog");
const blog = jest.requireMock("@mlbb/shared/blog") as {
  getPostBySlug: jest.MockedFunction<BlogModule["getPostBySlug"]>;
  getRelatedPosts: jest.MockedFunction<BlogModule["getRelatedPosts"]>;
};

const unpublishedPost: BlogPost = {
  title: "Draft guide",
  slug: "draft-guide",
  excerpt: "A draft article",
  author: { name: "Author", role: "Writer", image: "/author.png" },
  date: "2026-09-01",
  category: "Guides",
  tags: [],
  image: "/guide.png",
  published: false,
  content: "Draft content",
  contentHtml: "<p>Draft content</p>",
  readingTime: "1 min",
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("blog post route indexability", () => {
  it("returns a 404 for missing article metadata", async () => {
    const { generateMetadata } = await loadBlogPostPage();
    blog.getPostBySlug.mockResolvedValue(null);

    await expect(
      generateMetadata({ params: Promise.resolve({ slug: "missing" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("does not render or resolve related posts for an unpublished article", async () => {
    const { default: BlogPostPage } = await loadBlogPostPage();
    blog.getPostBySlug.mockResolvedValue(unpublishedPost);

    await expect(
      BlogPostPage({ params: Promise.resolve({ slug: unpublishedPost.slug }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(blog.getRelatedPosts).not.toHaveBeenCalled();
  });
});