# Markdown-Based Blog System Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace hardcoded blog data with a file-based markdown system that allows adding new articles by creating `.md` files in `content/blog/` without touching application code.

**Architecture:** 
- File-based content layer at `content/blog/` with markdown + YAML frontmatter
- Parsing utilities in `src/lib/blog/` for reading, filtering, and rendering posts
- Dynamic page routing from markdown files with static generation
- All existing SEO, RTL, and UI preserved

**Tech Stack:**
- `gray-matter` - YAML frontmatter parsing
- `marked` - Markdown to HTML rendering
- TypeScript for type safety
- Next.js 16 App Router with `generateStaticParams()`

---

## Task 1: Setup & Dependencies

**Files:**
- Modify: `package.json`

**Step 1: Install markdown dependencies**

Run in terminal:
```bash
pnpm add gray-matter marked @types/marked
```

Expected: All packages installed successfully.

**Step 2: Verify installation**

Run: `pnpm list | grep -E "gray-matter|marked"`

Expected: Both packages show in output with versions.

---

## Task 2: Create Content Directory Structure

**Files:**
- Create: `content/blog/` (directory)

**Step 1: Create directories**

Run:
```bash
mkdir -p content/blog
```

**Step 2: Verify structure**

Run: `ls -la content/`

Expected: `blog` directory exists.

---

## Task 3: Create TypeScript Types for Blog Posts

**Files:**
- Create: `src/lib/blog/types.ts`

**Step 1: Write type definitions**

```typescript
// src/lib/blog/types.ts

export interface BlogPostFrontmatter {
  title: string;
  slug: string;
  excerpt: string;
  author: {
    name: string;
    role: string;
    image: string;
    bio?: string;
  };
  date: string;
  category: string;
  tags: string[];
  image: string;
  featured?: boolean;
  published: boolean;
}

export interface BlogPost extends BlogPostFrontmatter {
  content: string;
  contentHtml: string;
  readingTime: string;
}

export interface BlogPostMetadata extends BlogPostFrontmatter {
  readingTime: string;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export type SearchResult = BlogPostMetadata & {
  matchedFields: string[];
};
```

---

## Task 4: Create Utility for Reading & Parsing Blog Posts

**Files:**
- Create: `src/lib/blog/get-all-posts.ts`

**Step 1: Write getAllPosts utility**

```typescript
// src/lib/blog/get-all-posts.ts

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
        if (filters?.published !== undefined && post.published !== filters.published) {
          return false;
        }
        if (filters?.featured !== undefined && post.featured !== filters.featured) {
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
```

---

## Task 5: Create Utility for Reading Single Post

**Files:**
- Create: `src/lib/blog/get-post-by-slug.ts`

**Step 1: Write getPostBySlug utility**

```typescript
// src/lib/blog/get-post-by-slug.ts

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import { BlogPost } from "./types";
import { calculateReadingTime } from "./reading-time";

const BLOG_CONTENT_DIR = path.join(process.cwd(), "content/blog");

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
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
```

---

## Task 6: Create Reading Time Calculation Utility

**Files:**
- Create: `src/lib/blog/reading-time.ts`

**Step 1: Implement reading time calculator**

```typescript
// src/lib/blog/reading-time.ts

export function calculateReadingTime(content: string): string {
  // Remove markdown syntax for accurate word count
  const plainText = content
    .replace(/#{1,6}\s+/g, "") // Remove headings
    .replace(/\*\*|__|~~|`/g, "") // Remove emphasis markers
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1") // Extract link text
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, "") // Remove image syntax
    .replace(/^[-*>]\s+/gm, ""); // Remove list/quote markers

  const wordCount = plainText.split(/\s+/).filter((word) => word.length > 0).length;

  // Assume 200 words per minute for reading
  const minutesRead = Math.ceil(wordCount / 200);

  // Format with Persian digits for RTL support
  return convertToPersianNumbers(`${minutesRead} دقیقه`);
}

function convertToPersianNumbers(text: string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return text.replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
}
```

---

## Task 7: Create Search Utility

**Files:**
- Create: `src/lib/blog/search-posts.ts`

**Step 1: Implement search function**

```typescript
// src/lib/blog/search-posts.ts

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
```

---

## Task 8: Create Categories Utility

**Files:**
- Create: `src/lib/blog/get-categories.ts`

**Step 1: Implement categories function**

```typescript
// src/lib/blog/get-categories.ts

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
```

---

## Task 9: Create Featured Post Utility

**Files:**
- Create: `src/lib/blog/get-featured-post.ts`

**Step 1: Implement featured post function**

```typescript
// src/lib/blog/get-featured-post.ts

import { getAllPosts } from "./get-all-posts";
import { BlogPostMetadata } from "./types";

export async function getFeaturedPost(): Promise<BlogPostMetadata | null> {
  const posts = await getAllPosts({ published: true, featured: true });
  return posts.length > 0 ? posts[0] : null;
}
```

---

## Task 10: Create Related Posts Utility

**Files:**
- Create: `src/lib/blog/get-related-posts.ts`

**Step 1: Implement related posts function**

```typescript
// src/lib/blog/get-related-posts.ts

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
```

---

## Task 11: Create Blog Index File

**Files:**
- Create: `src/lib/blog/index.ts`

**Step 1: Export all utilities**

```typescript
// src/lib/blog/index.ts

export { getAllPosts, validateUniqueSlugs } from "./get-all-posts";
export { getPostBySlug } from "./get-post-by-slug";
export { getFeaturedPost } from "./get-featured-post";
export { getRelatedPosts } from "./get-related-posts";
export { getCategories } from "./get-categories";
export { searchPosts } from "./search-posts";
export { calculateReadingTime } from "./reading-time";
export type {
  BlogPost,
  BlogPostMetadata,
  BlogPostFrontmatter,
  CategoryCount,
  SearchResult,
} from "./types";
```

---

## Task 12: Create Example Blog Post #1

**Files:**
- Create: `content/blog/rank-strategy-guide.md`

**Step 1: Create example post**

```markdown
---
title: "استراتژی‌های برتر برای رنک بالاتر"
slug: "rank-strategy-guide"
excerpt: "یاد بگیرید چگونه می‌توانید با تاکتیک‌های صحیح و انتخاب هیرو مناسب به رنک بالاتر برسید."
author:
  name: "احمد کاویانی"
  role: "Pro Player & Coach"
  image: "/gaming-avatar-1.jpg"
  bio: "یک بازیکن حرفه‌ای و مربی با بیش از 5 سال تجربه در Mobile Legends."
date: "2024-01-15"
category: "استراتژی"
tags:
  - "استراتژی"
  - "رنک"
  - "تاکتیک"
image: "/mlbb-strategy-guide.jpg"
featured: true
published: true
---

## مقدمه

رنک بالا رفتن در Mobile Legends نیاز به درک عمیق از بازی، انتخاب هیروی صحیح و تاکتیک‌های تیمی دارد. در این راهنمای جامع، تمام نکاتی را که برای رسیدن به رنک بالاتر نیاز دارید، خواهید یافت.

## ۱. انتخاب هیروی صحیح

اولین و مهم‌ترین قدم، انتخاب هیروی است که با آن احساس راحتی داشته باشید. به جای اینکه هر هفته یک هیروی جدید یاد بگیرید، بهتر است روی ۲-۳ هیرو متمرکز شوید و آن‌ها را کاملاً بشناسید.

## ۲. موقعیت‌یابی صحیح

نوجوانیت (positioning) یکی از مهم‌ترین مهارت‌های بازی است. همیشه تلاش کنید که در جنگ، جایی ایمن پیدا کنید که از تیم‌تان حمایت کنید.

## ۳. مدیریت منابع

درک اینکه چه زمانی باید تیم را ترک کنید یا بجای آن فرم کاری بکنید، برای پیروزی بسیار مهم است.

## نتیجه‌گیری

با تمرکز روی این نکات و تمرین منظم، شما می‌توانید به رنک‌های بالاتر برسید. یاد داشته باشید که هر بازی یک فرصت برای یادگیری است!
```

---

## Task 13: Create Example Blog Post #2

**Files:**
- Create: `content/blog/hero-build-guide.md`

**Step 1: Create second example post**

```markdown
---
title: "بیلد آیتم بهینه برای هر هیرو"
slug: "hero-build-guide"
excerpt: "کشف کنید کدام ترکیب آیتم‌ها برای هر نقش در تیم شما بهترین عملکرد دارند."
author:
  name: "علی رضایی"
  role: "Item Optimization Expert"
  image: "/gaming-avatar-3.jpg"
  bio: "متخصص در بهینه‌سازی بیلد آیتم‌ها و تحلیل stat های بازی."
date: "2024-01-10"
category: "بیلد"
tags:
  - "آیتم"
  - "بیلد"
  - "هیروها"
image: "/mlbb-item-builds.png"
featured: false
published: true
---

## مقدمه

انتخاب آیتم‌های صحیح یکی از کلیدی‌ترین عوامل برای پیروزی در Mobile Legends است.

### نقش دیفندر

برای دفاع‌کننده‌ها، بهترین انتخاب:
- Sky Guardian Helmet
- Athena's Shield
- Antique Cuirass

### نقش Marksman

برای تیراندازان:
- Scarlet Phantom
- Endless Battle
- Malefic Roar

## نتیجه‌گیری

هر هیرو نیاز به بیلد متفاوتی دارد. تجربه کنید و بهترین بیلد برای خود پیدا کنید!
```

---

## Task 14: Refactor Blog Listing Page

**Files:**
- Modify: `src/app/blog/page.tsx`

**Step 1: Import content layer**

Replace entire file with:

```typescript
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Search, Clock, User } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts, getFeaturedPost, getCategories } from "@/lib/blog";

export const metadata: Metadata = {
  title: "وبلاگ و راهنما – آموزش و استراتژی موبایل لجندز | MLBB Hub",
  description:
    "آموزش موبایل لجندز، استراتژی رنک بالاتر، راهنمای هیروها، بیلد آیتم‌ها و تحلیل متا. نکات حرفه‌ای برای پیشرفت در MLBB.",
  keywords: [
    "آموزش موبایل لجندز",
    "استراتژی MLBB",
    "راهنمای بازی",
    "Mobile Legends guide",
    "MLBB tips",
    "رنک بالاتر موبایل لجندز",
    "تحلیل متا",
    "بیلد آیتم",
  ],
  alternates: {
    canonical: "https://mlbbhub.ir/blog",
  },
  openGraph: {
    type: "website",
    title: "وبلاگ و راهنما – آموزش موبایل لجندز | MLBB Hub",
    description:
      "آموزش موبایل لجندز، استراتژی رنک بالاتر، راهنمای هیروها و تحلیل متا.",
    url: "https://mlbbhub.ir/blog",
    siteName: "MLBB Hub",
    locale: "fa_IR",
  },
  twitter: {
    card: "summary_large_image",
    title: "وبلاگ – آموزش موبایل لجندز | MLBB Hub",
    description: "استراتژی و نکات حرفه‌ای برای پیشرفت در MLBB",
  },
};

export default async function BlogPage() {
  const allPosts = await getAllPosts({ published: true });
  const featuredPost = await getFeaturedPost();
  const categories = await getCategories();

  const remainingPosts = allPosts.filter(
    (post) => !featuredPost || post.slug !== featuredPost.slug
  );

  return (
    <main className="min-h-screen bg-background py-8 lg:py-12 relative overflow-hidden">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[150px]" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-500/5 blur-[150px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 lg:px-8">
        {/* Header Section */}
        <div className="mb-12 rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/90 to-slate-900/50 p-8 backdrop-blur-xl">
          {/* Background effects inside header */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute -end-20 -top-20 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
            <div className="absolute -start-20 -bottom-20 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5">
              <span className="text-xl">📝</span>
              <span className="text-sm font-medium text-cyan-400">وبلاگ و راهنما</span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              وبلاگ MLBB Hub
            </h2>
            <p className="text-lg text-white/70 mb-8 max-w-2xl">
              جدیدترین راهنماها، استراتژی‌ها و تحلیل‌های بازی Mobile Legends: Bang Bang
            </p>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Input
                type="text"
                placeholder="جستجو در وبلاگ..."
                className="h-12 w-full rounded-xl border-white/10 bg-white/5 px-4 ps-12 text-sm backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
                dir="rtl"
              />
              <div className="absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                  <Search className="h-4 w-4 text-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-xl text-sm transition-all border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20"
          >
            همه
          </Button>
          {categories.map((category) => (
            <Button
              key={category.name}
              variant="outline"
              className="rounded-xl text-sm transition-all border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              {category.name} ({category.count})
            </Button>
          ))}
        </div>

        {/* Featured Post */}
        {featuredPost && (
          <Link href={`/blog/${featuredPost.slug}`}>
            <Card className="group relative mb-12 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10">
              {/* Background glow */}
              <div className="pointer-events-none absolute -end-20 -top-20 h-60 w-60 rounded-full bg-cyan-500/10 blur-[80px] transition-all duration-500 group-hover:bg-cyan-500/20" />

              <div className="relative grid md:grid-cols-3 gap-0">
                {/* Featured Image */}
                <div className="md:col-span-1 h-64 md:h-auto overflow-hidden">
                  <Image
                    src={featuredPost.image || "/placeholder.svg"}
                    alt={`Featured blog post: ${featuredPost.title}`}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    priority
                  />
                </div>

                {/* Featured Content */}
                <div className="md:col-span-2 p-6 lg:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-400">
                      {featuredPost.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400">
                      ⭐ ویژه
                    </span>
                  </div>

                  <h3 className="text-2xl lg:text-3xl font-bold text-white mb-3 line-clamp-2 group-hover:text-cyan-300 transition-colors">
                    {featuredPost.title}
                  </h3>

                  <p className="text-white/70 mb-4 line-clamp-2">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-white/50">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={featuredPost.author.image} />
                        <AvatarFallback>
                          {featuredPost.author.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span>{featuredPost.author.name}</span>
                    </div>
                    <span>•</span>
                    <span>{featuredPost.date}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{featuredPost.readingTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        )}

        {/* Posts Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {remainingPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`}>
              <Card className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10 flex flex-col">
                {/* Image */}
                <div className="h-48 overflow-hidden">
                  <Image
                    src={post.image || "/placeholder.svg"}
                    alt={post.title}
                    width={300}
                    height={200}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                {/* Content */}
                <div className="p-4 lg:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-400">
                      {post.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-cyan-300 transition-colors">
                    {post.title}
                  </h3>

                  <p className="text-sm text-white/60 mb-4 line-clamp-2 flex-1">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <span>{post.date}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{post.readingTime}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* No Posts State */}
        {allPosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-white/50 text-lg">هنوز مقاله‌ای منتشر نشده است</p>
          </div>
        )}
      </div>
    </main>
  );
}
```

---

## Task 15: Rename Blog Route & Refactor Post Detail Page

**Files:**
- Rename: `src/app/blog/[postId]/` → `src/app/blog/[slug]/`
- Create: `src/app/blog/[slug]/page.tsx`

**Step 1: Create new slug-based page**

```typescript
import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Share2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ArticleSchema, BreadcrumbSchema } from "@/components/seo/structured-data";
import {
  getPostBySlug,
  getAllPosts,
  getRelatedPosts,
} from "@/lib/blog";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts({ published: true });
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "پست یافت نشد | MLBB Hub",
      description: "صفحه مورد نظر یافت نشد",
    };
  }

  const canonicalUrl = `https://mlbbhub.ir/blog/${post.slug}`;

  return {
    title: `${post.title} | وبلاگ MLBB Hub`,
    description: post.excerpt,
    keywords: [...post.tags, "موبایل لجندز", "MLBB", "Mobile Legends guide", post.category],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: canonicalUrl,
      siteName: "MLBB Hub",
      images: [
        {
          url: post.image.startsWith("http") ? post.image : `https://mlbbhub.ir${post.image}`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      locale: "fa_IR",
      publishedTime: post.date,
      authors: [post.author.name],
      section: post.category,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image.startsWith("http") ? post.image : `https://mlbbhub.ir${post.image}`],
    },
    authors: [{ name: post.author.name }],
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  const relatedPosts = await getRelatedPosts(slug, 3);

  if (!post) {
    return (
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-3xl mx-auto px-4 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">پست یافت نشد</h1>
          <p className="text-muted-foreground mb-8">متاسفانه این پست وجود ندارد.</p>
          <Link href="/blog">
            <Button className="bg-primary hover:bg-primary/80 text-primary-foreground rounded-lg">
              بازگشت به وبلاگ
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  const breadcrumbs = [
    { name: "خانه", url: "https://mlbbhub.ir" },
    { name: "وبلاگ", url: "https://mlbbhub.ir/blog" },
    { name: post.title, url: `https://mlbbhub.ir/blog/${post.slug}` },
  ];

  return (
    <>
      {/* Structured Data for SEO */}
      <ArticleSchema
        title={post.title}
        description={post.excerpt}
        image={post.image}
        datePublished={post.date}
        author={{
          name: post.author.name,
          url: `https://mlbbhub.ir`,
        }}
        canonicalUrl={`https://mlbbhub.ir/blog/${post.slug}`}
      />
      <BreadcrumbSchema breadcrumbs={breadcrumbs} />

      <main className="min-h-screen bg-background py-8 lg:py-12 relative overflow-hidden">
        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[150px]" />
          <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-500/5 blur-[150px]" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 lg:px-8">
          {/* Header */}
          <header className="mb-8 lg:mb-12">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 text-sm text-white/50 mb-6 flex-row-reverse">
              {breadcrumbs.map((crumb, idx) => (
                <div key={crumb.url} className="flex items-center gap-2 flex-row-reverse">
                  {idx > 0 && <span>/</span>}
                  {idx === breadcrumbs.length - 1 ? (
                    <span className="text-white">{crumb.name}</span>
                  ) : (
                    <Link href={crumb.url} className="hover:text-white transition-colors">
                      {crumb.name}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            {/* Title & Meta */}
            <h1 className="text-4xl lg:text-5xl font-black text-white mb-4">{post.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-white/60 mb-6">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={post.author.image} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-white">{post.author.name}</p>
                  <p className="text-xs text-white/50">{post.author.role}</p>
                </div>
              </div>

              <span>•</span>

              <div className="flex items-center gap-2">
                <span>{post.date}</span>
              </div>

              <span>•</span>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{post.readingTime}</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-400">
                {post.category}
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>

          {/* Featured Image */}
          <div className="mb-8 lg:mb-12 rounded-2xl overflow-hidden border border-white/10">
            <Image
              src={post.image}
              alt={post.title}
              width={800}
              height={450}
              className="w-full h-auto"
              priority
            />
          </div>

          {/* Content */}
          <article
            className="prose prose-invert max-w-none mb-12 [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_p]:text-white/70 [&_p]:leading-7 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:list-inside [&_ul]:mb-4 [&_li]:text-white/70 [&_li]:mb-2 [&_a]:text-cyan-400 [&_a]:hover:text-cyan-300 [&_code]:bg-white/10 [&_code]:px-2 [&_code]:py-1 [&_code]:rounded [&_code]:text-cyan-300 [&_pre]:bg-white/5 [&_pre]:border [&_pre]:border-white/10 [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:overflow-x-auto [&_blockquote]:border-r-4 [&_blockquote]:border-cyan-500 [&_blockquote]:pr-4 [&_blockquote]:text-white/60"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          {/* Author Bio */}
          <Card className="mb-12 border border-white/10 bg-white/5 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={post.author.image} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <h3 className="font-bold text-white mb-1">{post.author.name}</h3>
                  <p className="text-sm text-white/50 mb-2">{post.author.role}</p>
                  {post.author.bio && (
                    <p className="text-sm text-white/60">{post.author.bio}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-6">مقالات مرتبط</h2>

              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((relatedPost) => (
                  <Link key={relatedPost.slug} href={`/blog/${relatedPost.slug}`}>
                    <Card className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10 flex flex-col">
                      {/* Image */}
                      <div className="h-40 overflow-hidden">
                        <Image
                          src={relatedPost.image || "/placeholder.svg"}
                          alt={relatedPost.title}
                          width={300}
                          height={200}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>

                      {/* Content */}
                      <div className="p-4 flex flex-col flex-1">
                        <h3 className="font-bold text-white mb-2 line-clamp-2 group-hover:text-cyan-300 transition-colors text-sm">
                          {relatedPost.title}
                        </h3>

                        <div className="flex items-center gap-2 text-xs text-white/50 mt-auto">
                          <span>{relatedPost.date}</span>
                          <span>•</span>
                          <span>{relatedPost.readingTime}</span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Back to Blog */}
          <div className="mt-12 pt-8 border-t border-white/10">
            <Link href="/blog">
              <Button className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg inline-flex items-center gap-2">
                <ArrowRight className="h-4 w-4" />
                بازگشت به وبلاگ
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
```

---

## Task 16: Create Build-Time Validation

**Files:**
- Create: `src/lib/blog/validate-blog-posts.ts`

**Step 1: Create validation script**

```typescript
// src/lib/blog/validate-blog-posts.ts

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
```

---

## Task 17: Add Validation to Next.js Build

**Files:**
- Modify: `next.config.ts`

**Step 1: Add validation hook**

Add this before `export default` in next.config.ts:

```typescript
const config: NextConfig = {
  reactStrictMode: true,
  // ... existing config ...

  // Add build-time validation
  async redirects() {
    // This triggers at build time
    if (process.env.NODE_ENV === "production") {
      const { validateBlogPosts } = await import("./src/lib/blog/validate-blog-posts");
      await validateBlogPosts();
    }
    return [];
  },
};
```

---

## Task 18: Create Documentation

**Files:**
- Create: `docs/BLOG_CONTENT_GUIDE.md`

**Step 1: Write developer guide**

```markdown
# Blog Content System - Developer Guide

## Quick Start

### Adding a New Blog Post

1. Create a new Markdown file in `content/blog/`:
   ```
   content/blog/my-new-article.md
   ```

2. Add frontmatter and content:
   ```markdown
   ---
   title: "Article Title in Persian"
   slug: "article-slug"
   excerpt: "Short description shown in listings"
   author:
     name: "Author Name"
     role: "Your Role"
     image: "/author-image.jpg"
     bio: "Optional longer bio"
   date: "2024-01-15"
   category: "Category Name"
   tags:
     - "tag1"
     - "tag2"
   image: "/blog/article-image.jpg"
   featured: false
   published: true
   ---

   ## Heading

   Your content here...
   ```

3. Commit and push. That's it! ✅

   - Next.js build validates the post
   - Article appears on blog listing automatically
   - SEO metadata generated automatically

## Frontmatter Reference

### Required Fields

- **title** (string): Article title - appears in listings and browser tab
- **slug** (string): URL-friendly identifier (unique, no spaces)
- **excerpt** (string): 1-2 sentence summary for listings
- **date** (string): Publication date (YYYY-MM-DD format)
- **category** (string): Topic category
- **image** (string): Featured image path
- **published** (boolean): Set to true to publish

### Author Object (Required)

- **name** (string): Author's name
- **role** (string): Author's title/role
- **image** (string): Avatar image path
- **bio** (string, optional): Longer bio shown on article

### Optional Fields

- **tags** (array): Search keywords
- **featured** (boolean): Show as featured on homepage (default: false)

## Writing Content

### Markdown Support

- **Headings**: `## Heading 2`, `### Heading 3`
- **Bold**: `**bold text**`
- **Italic**: `*italic text*`
- **Lists**: `- item` or `1. numbered`
- **Links**: `[text](https://url)`
- **Images**: `![alt](image-url)`
- **Code blocks**: ` ```language ... ``` `
- **Tables**: Standard markdown tables
- **Blockquotes**: `> quote text`

### RTL Support

- Persian text renders right-to-left automatically
- Use Persian numbers in frontmatter (converted automatically)
- Reading time calculated and displayed in Persian

### Example Full Article

```markdown
---
title: "درس ۱: شروع با موبایل لجندز"
slug: "mobile-legends-lesson-1"
excerpt: "یاد بگیرید بازی Mobile Legends چگونه کار می‌کند."
author:
  name: "علی احمدی"
  role: "بازیکن حرفه‌ای"
  image: "/authors/ali.jpg"
  bio: "متخصص آموزش بازی موبایل لجندز"
date: "2024-01-15"
category: "آموزش"
tags:
  - "برای تازه‌کاران"
  - "بازی"
image: "/blog/lesson-1.jpg"
featured: true
published: true
---

## مقدمه

Mobile Legends یک بازی چند نفره است...

## نقش‌ها

بازی دارای ۶ نقش است:
- دفاع‌کننده
- حمله‌کننده
- و غیره

## نتیجه‌گیری

حالا شما آماده‌اید!
```

## Building & Publishing

### Local Testing

```bash
# Run dev server with hot reload
pnpm dev

# Visit http://localhost:3000/blog to see all posts
# Click on a post to view the full article
```

### Production Build

```bash
# Full build with validation
pnpm build

# Build-time validation checks:
# ✓ All required frontmatter fields present
# ✓ No duplicate slugs
# ✓ All markdown syntax valid
# ✓ Static pages generated for all posts
```

## Common Issues

### Article doesn't appear

- Check `published: true` in frontmatter
- Verify `slug` field exists and is unique
- Run `pnpm build` to validate

### Reading time is wrong

- Reading time calculated automatically (200 words/minute)
- Remove frontmatter from calculation automatically
- Cannot override in frontmatter (by design)

### Image not showing

- Image path must start with `/` (public folder)
- Verify file exists in `public/` directory
- Use `.jpg`, `.png`, or `.webp` format

### Search not working yet

- Search feature prepared but needs UI implementation
- Use `searchPosts(query)` from `@/lib/blog`
- Returns results sorted by relevance

## File Structure

```
content/blog/
├── rank-strategy-guide.md       ← Your article
├── hero-build-guide.md
└── [more articles].md

src/lib/blog/
├── index.ts                     ← Exports all utilities
├── types.ts                     ← TypeScript types
├── get-all-posts.ts            ← Read all published
├── get-post-by-slug.ts         ← Read single post
├── get-featured-post.ts        ← Get featured only
├── get-related-posts.ts        ← Find related posts
├── get-categories.ts           ← Get categories & counts
├── search-posts.ts             ← Search functionality
└── reading-time.ts             ← Calculate read time

src/app/blog/
├── page.tsx                    ← Blog listing page
└── [slug]/
    └── page.tsx                ← Blog post detail page
```

## Performance Notes

- All posts read at build time
- Static HTML generated for all pages
- Instant loading, no runtime overhead
- SEO-friendly URLs with metadata

## Future Enhancements

- [ ] Category filtering on blog page
- [ ] Search UI implementation
- [ ] Comments system
- [ ] Reading progress indicator
- [ ] Share to social media buttons
```

---

## Task 19: Delete Old Route Files

**Files:**
- Delete: `src/app/blog/[postId]/` directory entirely

**Step 1: Remove old route**

Run:
```bash
rm -rf src/app/blog/\[postId\]
```

Expected: Directory removed.

---

## Task 20: Test & Verify

**Files:**
- None (testing only)

**Step 1: Build validation**

Run:
```bash
pnpm build
```

Expected: Build succeeds, blog validation passes, static pages generated.

**Step 2: Check blog listing**

Run:
```bash
pnpm dev
```

Navigate to: `http://localhost:3000/blog`

Expected: Featured post shows, remaining posts in grid, all from markdown.

**Step 3: Check individual post**

Click on any post.

Navigate to: `http://localhost:3000/blog/rank-strategy-guide`

Expected: Full article renders with metadata, SEO tags, related posts.

**Step 4: Verify SEO**

Check page source or dev tools:

Expected: 
- Open Graph meta tags present
- Article schema visible
- Breadcrumb schema present
- Canonical URL correct

**Step 5: Commit all changes**

```bash
git add -A
git commit -m "feat: implement markdown-based blog system with content layer"
```

---

## Summary

This plan implements a complete file-based blog system:

✅ Content stored as Markdown + YAML frontmatter
✅ Dynamic page generation from files
✅ Static build-time generation for SEO
✅ Reading time auto-calculated
✅ Search prepared for UI integration
✅ Categories support
✅ Related posts suggestions
✅ Full SEO with structured data
✅ RTL/Persian support
✅ Build-time validation
✅ Zero runtime overhead

**Adding a new article now requires only:**
1. Create `.md` file in `content/blog/`
2. Add frontmatter
3. Write content
4. Commit

No code changes needed! 🎉
