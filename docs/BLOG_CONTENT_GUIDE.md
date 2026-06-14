# Blog Content System - Developer Guide

## Quick Start

### Adding a New Blog Post

1. **Create a new Markdown file** in `content/blog/`:
   ```
   content/blog/my-new-article.md
   ```

2. **Add frontmatter and content** to the file:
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

3. **Commit and push**. That's it! ✅
   - Next.js build validates the post automatically
   - Article appears on blog listing automatically
   - SEO metadata generated automatically
   - Static page generated for the article

---

## Frontmatter Reference

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Article title - appears in listings and browser tab |
| `slug` | string | URL-friendly identifier (unique, no spaces, lowercase) |
| `excerpt` | string | 1-2 sentence summary shown in listings |
| `date` | string | Publication date (YYYY-MM-DD format) |
| `category` | string | Article category/topic |
| `image` | string | Featured image path (must start with `/`) |
| `published` | boolean | Set to `true` to publish, `false` to draft |

### Author Object (Required)

```yaml
author:
  name: "Author Name"        # (required) Author's full name
  role: "Author's Title"      # (required) Author's role/title
  image: "/author-image.jpg"  # (required) Avatar image path
  bio: "Optional biography"   # (optional) Longer bio shown on article
```

### Optional Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `tags` | array | `[]` | Search keywords and topics |
| `featured` | boolean | `false` | Show as featured article on homepage |

### Automatic Fields (Do NOT include in frontmatter)

These are calculated automatically:
- `readingTime` - Calculated from content (200 words/minute)

---

## Writing Content

### Supported Markdown Features

✅ **Headings**: `## Heading 2`, `### Heading 3`, etc.
✅ **Bold**: `**bold text**`
✅ **Italic**: `*italic text*`
✅ **Lists**: `- item` or `1. numbered item`
✅ **Links**: `[text](https://url)`
✅ **Images**: `![alt](image-url)`
✅ **Code blocks**: ` ```language ... ``` `
✅ **Tables**: Standard markdown tables
✅ **Blockquotes**: `> quote text`
✅ **Line breaks**: Double newline for paragraphs

### RTL Support for Persian

Persian text automatically renders right-to-left:
- Dates and numbers are converted to Persian numerals
- Reading time displays in Persian
- All text aligns properly for RTL layout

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

---

## Building & Publishing

### Local Development

```bash
# Start development server with hot reload
pnpm dev

# Visit http://localhost:3000/blog to see all posts
# New/edited markdown files appear immediately with hot reload
# Click on any post to view the full article
```

### Production Build

```bash
# Run full build with validation
pnpm build

# Build-time checks include:
# ✓ All required frontmatter fields present
# ✓ No duplicate slugs
# ✓ All markdown syntax valid
# ✓ Static pages generated for all published posts
```

### Deploy

```bash
# Start production server (requires pnpm build first)
pnpm start

# Visit http://localhost:3000/blog on production
```

---

## Common Issues & Solutions

### Article doesn't appear on blog page

**Check list:**
- ✓ `published: true` in frontmatter
- ✓ `slug` field exists and is unique (no two posts same slug)
- ✓ File is named `*.md` (not .txt or .mdx)
- ✓ Run `pnpm build` to validate

**Solution:**
```bash
pnpm dev  # Check browser console for validation errors
```

### Reading time is wrong

- Reading time calculated automatically (200 words/minute average)
- Markdown syntax (headers, links, etc.) removed from calculation
- Cannot override in frontmatter (by design - always accurate)

**Note:** Read more = higher reading time. If your article shows `1 دقیقه` but feels longer, add more content.

### Image not showing on article

**Check list:**
- ✓ Image path starts with `/` (e.g., `/blog/image.jpg`)
- ✓ File exists in `public/` directory
- ✓ Filename matches exactly (case-sensitive)
- ✓ Use supported formats: `.jpg`, `.png`, `.webp`, `.gif`

**Example:**
```
Public file: public/blog/my-article.jpg
Reference in frontmatter: image: "/blog/my-article.jpg"
```

### Build fails with "Missing required field"

**Error message:** `Missing required field "field_name" in filename.md`

**Solution:**
1. Open the file mentioned in the error
2. Check frontmatter has all required fields
3. Verify field names match exactly (case-sensitive)
4. Ensure no typos (e.g., `autho` instead of `author`)

**Required fields:**
```yaml
title: string
slug: string
excerpt: string
author:
  name: string
  role: string
  image: string
date: string (YYYY-MM-DD)
category: string
image: string (path starting with /)
published: boolean
```

### Duplicate slug error

**Error message:** `Duplicate slug "slug-name" found in multiple files`

**Solution:** Each article must have a unique `slug`. If you're copying an article:
```bash
# Before:
# post1.md: slug: "my-article"
# post2.md: slug: "my-article"  ❌ ERROR

# After:
# post1.md: slug: "my-article"
# post2.md: slug: "my-article-updated"  ✅ FIXED
```

### Search not working yet

The search feature is prepared but needs UI implementation.

**To use search programmatically:**
```typescript
import { searchPosts } from "@/lib/blog"

const results = await searchPosts("rнк strategy")
// Returns posts matching title, excerpt, tags, or category
```

---

## File Structure

### Content Directory
```
content/blog/
├── rank-strategy-guide.md       ← Your article 1
├── hero-build-guide.md          ← Your article 2
├── meta-analysis-january.md     ← Your article 3
└── [more articles].md
```

### Library Directory
```
src/lib/blog/
├── index.ts                     ← Exports all utilities
├── types.ts                     ← TypeScript types
├── get-all-posts.ts            ← Read all published posts
├── get-post-by-slug.ts         ← Read single post by slug
├── get-featured-post.ts        ← Get featured post only
├── get-related-posts.ts        ← Find related articles
├── get-categories.ts           ← Get categories with counts
├── search-posts.ts             ← Search functionality
├── reading-time.ts             ← Calculate reading time
└── validate-blog-posts.ts      ← Build-time validation
```

### Pages Directory
```
src/app/blog/
├── page.tsx                    ← Blog listing page
│                               (shows all posts + featured)
└── [slug]/
    └── page.tsx                ← Individual blog post page
                                (dynamic per slug)
```

---

## Utilities Reference

### Get All Published Posts

```typescript
import { getAllPosts } from "@/lib/blog"

const posts = await getAllPosts({ published: true })
// Returns: BlogPostMetadata[]
// Sorted by date (newest first)
```

### Get Single Post by Slug

```typescript
import { getPostBySlug } from "@/lib/blog"

const post = await getPostBySlug("rank-strategy-guide")
// Returns: BlogPost | null
// Includes rendered HTML content
```

### Get Featured Post

```typescript
import { getFeaturedPost } from "@/lib/blog"

const featured = await getFeaturedPost()
// Returns: BlogPostMetadata | null
// First published post with featured: true
```

### Get Related Posts

```typescript
import { getRelatedPosts } from "@/lib/blog"

const related = await getRelatedPosts("rank-strategy-guide", 3)
// Returns: BlogPostMetadata[]
// Matches by category or tags, limited to 3
```

### Get Categories

```typescript
import { getCategories } from "@/lib/blog"

const categories = await getCategories()
// Returns: { name: string; count: number }[]
// Sorted by count (most used first)
```

### Search Posts

```typescript
import { searchPosts } from "@/lib/blog"

const results = await searchPosts("strategy")
// Returns: SearchResult[] (includes matchedFields)
// Searches: title, excerpt, tags, category
```

### Calculate Reading Time

```typescript
import { calculateReadingTime } from "@/lib/blog"

const time = calculateReadingTime(content)
// Returns: "۸ دقیقه" (Persian format)
```

---

## Performance Notes

- ✅ All posts read at **build time** (not runtime)
- ✅ Static HTML generated for all pages
- ✅ **Zero runtime overhead** - pure static files
- ✅ **Instant page loads** - no database queries
- ✅ **SEO friendly** - full metadata in HTML
- ✅ RTL/Persian support built-in

---

## Future Enhancements

Prepared infrastructure for:
- [ ] Category filtering on blog page
- [ ] Search UI implementation
- [ ] Comments system
- [ ] Reading progress indicator
- [ ] Share to social media buttons
- [ ] Author bio pages
- [ ] Tags pages
- [ ] Newsletter subscription

---

## Troubleshooting

### Check file encoding

Files must be UTF-8 encoded (especially for Persian text):
```bash
file -b --mime-encoding content/blog/my-article.md
# Should show: utf-8
```

### View all post metadata

Check what posts are loaded during build:
```bash
pnpm build | grep "Published Posts:"
```

### Reset and rebuild

If strange issues occur:
```bash
rm -rf .next
pnpm build
pnpm dev
```

### Check file permissions

Ensure blog files are readable:
```bash
ls -la content/blog/
# Should show: -rw-r--r-- for .md files
```

---

## Support

For issues or questions:
1. Check the examples in `content/blog/`
2. Review your frontmatter against this guide
3. Ensure file encoding is UTF-8
4. Run `pnpm build` to see validation errors
5. Check browser console during `pnpm dev`

Happy writing! ✍️
