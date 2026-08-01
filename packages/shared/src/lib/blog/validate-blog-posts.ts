import { getAllPosts, validateUniqueSlugs } from "./get-all-posts";

export async function validateBlogPosts(): Promise<void> {
  console.log("🔍 Validating blog posts...");

  try {
    // Check for duplicate slugs
    const slugErrors = await validateUniqueSlugs();
    if (slugErrors.length > 0) {
      throw new Error(
        `❌ Slug validation failed:\n${slugErrors.join("\n")}`
      );
    }

    // Get all published posts
    const posts = await getAllPosts({ published: true });

    if (posts.length === 0) {
      console.warn("⚠️ No published posts found");
      return;
    }

    console.log(`✅ Validation passed! Found ${posts.length} published posts`);
    console.log("\nPublished Posts:");
    posts.forEach((post) => {
      console.log(`  • ${post.title} (${post.slug})`);
    });
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Unknown validation error"
    );
    process.exit(1);
  }
}
