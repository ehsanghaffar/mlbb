import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { BlogPostMetadata } from "./types";
import { calculateReadingTime } from "./reading-time";

const BLOG_CONTENT_DIR = path.join(process.cwd(), "content/blog");

export async function getAllPosts(
  filters?: {
    published?: boolean;
    featured?: boolean;
  }
): Promise<BlogPostMetadata[]> {
  try {
    // Ensure directory exists
    if (!fs.existsSync(BLOG_CONTENT_DIR)) {
      return [];
    }

    // Read all .md files from content/blog directory
    const files = fs
      .readdirSync(BLOG_CONTENT_DIR)
      .filter((file) => file.endsWith(".md"));

    const posts: BlogPostMetadata[] = files
      .map((file) => {
        const filePath = path.join(BLOG_CONTENT_DIR, file);
        const fileContent = fs.readFileSync(filePath, "utf-8");
        const { data, content } = matter(fileContent);

        // Validate required fields
        const requiredFields = [
          "title",
          "slug",
          "excerpt",
          "date",
          "category",
          "image",
          "published",
        ];
        for (const field of requiredFields) {
          if (!data[field] && field !== "published") {
            throw new Error(
              `Missing required field "${field}" in ${file}. ` +
                `Required fields: ${requiredFields.join(", ")}`
            );
          }
        }

        // Validate author object
        if (!data.author || !data.author.name) {
          throw new Error(
            `Missing author.name in ${file}. Author must have at least { name, role, image }`
          );
        }

        // Validate slug uniqueness (build-time check)
        const readingTime = calculateReadingTime(content);

        return {
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          author: data.author,
          date: data.date,
          category: data.category,
          tags: data.tags || [],
          image: data.image,
          featured: data.featured || false,
          published: data.published !== false,
          readingTime,
        };
      })
      .filter((post) => {
        // Apply filters
        if (
          filters?.published !== undefined &&
          post.published !== filters.published
        ) {
          return false;
        }
        if (
          filters?.featured !== undefined &&
          post.featured !== filters.featured
        ) {
          return false;
        }
        return true;
      })
      // Sort by newest date first
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return posts;
  } catch (error) {
    console.error("Error reading blog posts:", error);
    return [];
  }
}

// Build-time validation for duplicate slugs
export async function validateUniqueSlugs(): Promise<string[]> {
  const posts = await getAllPosts();
  const slugs = new Map<string, string>();
  const duplicates: string[] = [];

  for (const post of posts) {
    if (slugs.has(post.slug)) {
      duplicates.push(
        `Duplicate slug "${post.slug}" found in multiple files`
      );
    }
    slugs.set(post.slug, post.title);
  }

  if (duplicates.length > 0) {
    console.error("Slug validation errors:", duplicates);
  }

  return duplicates;
}
