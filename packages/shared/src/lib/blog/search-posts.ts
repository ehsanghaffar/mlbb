import { getAllPosts } from "./get-all-posts";
import { SearchResult } from "./types";

export async function searchPosts(query: string): Promise<SearchResult[]> {
  if (!query.trim()) {
    return [];
  }

  const posts = await getAllPosts({ published: true });
  const normalizedQuery = query.toLowerCase();

  const results: SearchResult[] = posts
    .map((post) => {
      const matchedFields: string[] = [];

      // Search in title
      if (post.title.toLowerCase().includes(normalizedQuery)) {
        matchedFields.push("title");
      }

      // Search in excerpt
      if (post.excerpt.toLowerCase().includes(normalizedQuery)) {
        matchedFields.push("excerpt");
      }

      // Search in tags
      if (
        post.tags.some((tag) =>
          tag.toLowerCase().includes(normalizedQuery)
        )
      ) {
        matchedFields.push("tags");
      }

      // Search in category
      if (post.category.toLowerCase().includes(normalizedQuery)) {
        matchedFields.push("category");
      }

      return {
        ...post,
        matchedFields,
      };
    })
    .filter((post) => post.matchedFields.length > 0)
    // Sort by relevance (more fields matched = higher priority)
    .sort((a, b) => b.matchedFields.length - a.matchedFields.length);

  return results;
}
