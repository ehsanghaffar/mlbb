import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import { BlogPost } from "./types";
import { calculateReadingTime } from "./reading-time";

const BLOG_CONTENT_DIR = path.join(process.cwd(), "content/blog");

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    // Ensure directory exists
    if (!fs.existsSync(BLOG_CONTENT_DIR)) {
      return null;
    }

    const files = fs
      .readdirSync(BLOG_CONTENT_DIR)
      .filter((file) => file.endsWith(".md"));

    const file = files.find((f) => {
      const filePath = path.join(BLOG_CONTENT_DIR, f);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data } = matter(fileContent);
      return data.slug === slug;
    });

    if (!file) {
      return null;
    }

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

    const readingTime = calculateReadingTime(content);
    const contentHtml = await marked(content);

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
      content,
      contentHtml,
      readingTime,
    };
  } catch (error) {
    console.error(`Error reading post with slug "${slug}":`, error);
    return null;
  }
}
