import { describe, expect, it } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleSchema } from "@/components/seo/structured-data";

function renderArticleSchema(props: {
  image?: string;
  dateModified?: string;
}) {
  const markup = renderToStaticMarkup(
    <ArticleSchema
      title="Hero guide"
      description="A practical guide"
      author="Author"
      datePublished="2026-07-28"
      url="https://mlbbhub.ir/blog/hero-guide"
      {...props}
    />,
  );
  const json = markup.match(/<script[^>]*>(.*?)<\/script>/)?.[1];

  if (!json) {
    throw new Error("Article schema script was not rendered");
  }

  return JSON.parse(json) as Record<string, unknown>;
}

describe("ArticleSchema", () => {
  it("uses an absolute image URL and omits an unknown modification date", () => {
    const schema = renderArticleSchema({ image: "/articles/hero-guide.png" });

    expect(schema.image).toBe("https://mlbbhub.ir/articles/hero-guide.png");
    expect(schema).not.toHaveProperty("dateModified");
  });

  it("includes a supplied modification date", () => {
    const schema = renderArticleSchema({ dateModified: "2026-08-02" });

    expect(schema.dateModified).toBe("2026-08-02");
  });
});