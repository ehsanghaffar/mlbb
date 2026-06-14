import { getAllPosts } from "./get-all-posts";
import { BlogPostMetadata } from "./types";

export async function getRelatedPosts(
  currentSlug: string,
  limit: number = 3
): Promise<BlogPostMetadata[]> {
  const posts = await getAllPosts({ published: true });
  const currentPost = posts.find((p) => p.slug === currentSlug);

  if (!currentPost) {
    return [];
  }

  // Find posts with matching category or tags
  const related = posts
    .filter((post) => post.slug !== currentSlug)
    .map((post) => {
      let score = 0;

      // Same category
      if (post.category === currentPost.category) {
        score += 10;
      }

      // Shared tags
      const sharedTags = post.tags.filter((tag) =>
        currentPost.tags.includes(tag)
      ).length;
      score += sharedTags * 5;

      return { post, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ post }) => post);

  return related;
}
