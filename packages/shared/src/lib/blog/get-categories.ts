import { getAllPosts } from "./get-all-posts";
import { CategoryCount } from "./types";

export async function getCategories(): Promise<CategoryCount[]> {
  const posts = await getAllPosts({ published: true });

  const categoryMap = new Map<string, number>();

  for (const post of posts) {
    const current = categoryMap.get(post.category) || 0;
    categoryMap.set(post.category, current + 1);
  }

  return Array.from(categoryMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
