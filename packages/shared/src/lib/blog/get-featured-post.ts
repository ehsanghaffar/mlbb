import { getAllPosts } from "./get-all-posts";
import { BlogPostMetadata } from "./types";

export async function getFeaturedPost(): Promise<BlogPostMetadata | null> {
  const posts = await getAllPosts({ published: true, featured: true });
    return posts[0] ?? null;
}
