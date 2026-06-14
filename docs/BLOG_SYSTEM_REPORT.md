# MLBB Hub Blog System - Status Report & Guide

## Executive Summary

The MLBB Hub blog system is currently in a **prototype/MVP stage** with mock data. Blog posts are hardcoded as mock data objects and not persisted in the database. The system has a solid UI/UX foundation with SEO optimization and Persian language support, but lacks persistence and content management capabilities.

**Current Status:** ⚠️ Functional but not production-ready for content management

---

## Current Blog Architecture

### Directory Structure
```
src/app/blog/
├── page.tsx              # Blog listing page
├── [postId]/
│   └── page.tsx         # Individual blog post page
└── loading.tsx          # Loading skeleton

components/
└── (blog-related UI components are in shared component folders)
```

### Database Schema
**Current State:** ❌ No blog/post model in Prisma schema

The Prisma schema currently includes:
- `Hero` - Game heroes
- `Statistic` - Hero statistics  
- `Relation` - Hero counters/synergies
- `Skill` - Hero skills

**Missing:** Blog/Post model for data persistence

---

## Current Implementation Details

### 1. Blog Listing Page (`/src/app/blog/page.tsx`)

**Features:**
- Displays 4 mock blog posts
- Featured post with hero image and full content preview
- Grid layout for remaining posts (3 columns on desktop)
- Category filtering UI (non-functional)
- Search bar (non-functional UI only)
- RTL Persian language support
- Full SEO metadata and Open Graph tags

**Mock Data Structure:**
```typescript
const blogPosts = [
  {
    id: "1",
    title: "استراتژی‌های برتر برای رنک بالاتر",
    excerpt: "...",
    author: {
      name: "احمد کاویانی",
      image: "/gaming-avatar-1.jpg"
    },
    date: "۱۴۰۲/۱۰/۲۵",
    readTime: "۸ دقیقه",
    category: "استراتژی",
    image: "/mlbb-strategy-guide.jpg",
    tags: ["استراتژی", "رنک", "تاکتیک"]
  },
  // ... 3 more posts
]
```

### 2. Individual Post Page (`/src/app/blog/[postId]/page.tsx`)

**Features:**
- Dynamic metadata generation for SEO
- Structured data (JSON-LD) for ArticleSchema and BreadcrumbSchema
- Author bio card
- Newsletter signup section
- Back navigation
- Share button (UI only)
- Tag filtering links (non-functional)
- Full article content with HTML rendering
- Responsive layout (sidebar on desktop, full-width on mobile)

**Mock Data Structure:**
```typescript
const blogPostsData: Record<string, {
  id: string;
  title: string;
  excerpt: string;
  author: { name, role, image, bio };
  date: string;
  dateISO: string;  // For structured data
  readTime: string;
  category: string;
  image: string;
  tags: string[];
  content: string;  // Raw HTML string
}> = { ... }
```

### 3. Current Blog Posts

The system includes 4 mock blog posts:

1. **"استراتژی‌های برتر برای رنک بالاتر"** (Top Strategies for Higher Rank)
   - Category: استراتژی (Strategy)
   - Author: احمد کاویانی
   - Read time: 8 minutes
   - Contains HTML content with h2, p tags

2. **"معرفی هیروی جدید: آبسیدیا"** (New Hero Introduction: Absidia)
   - Category: هیرو (Hero)
   - Author: سارا محمدی
   - Read time: 5 minutes

3. **"بیلد آیتم بهینه برای هر هیرو"** (Optimal Item Builds for Each Hero)
   - Category: بیلد (Build)
   - Author: علی رضایی
   - Read time: 15 minutes

4. **"تحلیل متا فعلی: نوامبر ۲۰۲۵"** (Current Meta Analysis: November 2025)
   - Category: تحلیل متا (Meta Analysis)
   - Author: محسن احمدی
   - Read time: 20 minutes

---

## SEO & Metadata Implementation

### Strengths ✅
- Dynamic Open Graph tags with image preview
- Twitter Card integration
- Proper canonical URLs
- Schema.org structured data (Article, Breadcrumb)
- Proper heading hierarchy
- Image alt text for accessibility
- Meta description and keywords

### Areas for Enhancement
- No XML sitemap generation for blog posts
- Blog posts not indexed in robots.txt
- No RSS feed for blog
- No structured author schema

---

## Current Limitations & Issues

### 1. **No Database Persistence** ❌
- Blog posts are hardcoded mock data
- Cannot add new posts without code changes
- No content versioning or history
- No backup mechanism

### 2. **No Admin/CMS Interface** ❌
- No way to create posts via UI
- No rich text editor
- No draft/publish workflow
- No post scheduling

### 3. **Incomplete Features** ⚠️
- **Search:** UI present but doesn't filter posts
- **Category filter:** UI present but not functional
- **Tags:** Show in UI but don't filter
- **Share button:** UI only, not connected to social media APIs
- **Newsletter signup:** No backend integration
- **Author follow:** UI only

### 4. **No Comment System** ❌
- No user engagement features
- No feedback mechanism

### 5. **Performance Considerations**
- All posts loaded in memory on blog listing page
- No pagination or lazy loading
- No caching strategy for blog content

---

## How to Add Blog Posts (Current System)

#### To Add a New Blog Post:

**Step 1:** Edit `/src/app/blog/[postId]/page.tsx`

**Step 2:** Add a new entry to the `blogPostsData` object:

```typescript
const blogPostsData: Record<string, { ... }> = {
  "1": { ... existing posts ... },
  "5": {  // New post ID
    id: "5",
    title: "عنوان پست جدید",
    excerpt: "خلاصه کوتاه پست",
    author: {
      name: "نام نویسنده",
      role: "عنوان شغلی",
      image: "/path-to-author-image.jpg",
      bio: "معرفی کوتاه از نویسنده"
    },
    date: "۱۴۰۲/۱۲/۱۵",  // Persian date format
    dateISO: "2024-03-05",   // ISO date for structured data
    readTime: "۱۰ دقیقه",
    category: "دسته‌بندی",
    image: "/path-to-featured-image.jpg",
    tags: ["برچسب۱", "برچسب۲", "برچسب۳"],
    content: `
      <h2>عنوان بخش</h2>
      <p>متن پست...</p>
      <h2>بخش دوم</h2>
      <p>محتوای بیشتر...</p>
    `
  }
}
```

**Step 3:** Add post to blog listing page `/src/app/blog/page.tsx`:

```typescript
const blogPosts = [
  // ... existing posts ...
  {
    id: "5",
    title: "عنوان پست جدید",
    excerpt: "خلاصه کوتاه پست",
    author: { name: "نام نویسنده", image: "/path.jpg" },
    date: "۱۴۰۲/۱۲/۱۵",
    readTime: "۱۰ دقیقه",
    category: "دسته‌بندی",
    image: "/path-to-featured-image.jpg",
    tags: ["برچسب۱", "برچسب۲"]
  }
]
```

**Step 4:** Create/upload images to `/public/` directory

**Step 5:** Update the link to the new post:
```typescript
<Link href={`/blog/5`}>  // Use the new post ID
```

### 🔄 To Edit an Existing Blog Post:

1. Find the post ID (1-4 currently)
2. Edit the corresponding entry in both files:
   - Update metadata in `blogPostsData` object
   - Update excerpt/category/tags in `blogPosts` array
3. Modify the `content` HTML string with new content
4. Update or replace the featured image
5. No rebuild needed—changes appear immediately during development

---

## Current Features Status

| Feature | Status | Notes |
|---------|--------|-------|
| Blog Listing | ✅ Working | Mock data only |
| Blog Post Display | ✅ Working | Mock data only |
| Featured Post | ✅ Working | First post featured |
| SEO Metadata | ✅ Implemented | Dynamic generation |
| Structured Data | ✅ Implemented | Article & Breadcrumb |
| Author Info | ✅ Working | Mock data |
| Tags | ⚠️ UI Only | Not functional |
| Categories | ⚠️ UI Only | Not functional |
| Search | ⚠️ UI Only | Not functional |
| Share Button | ⚠️ UI Only | Not integrated |
| Newsletter Signup | ⚠️ UI Only | No backend |
| Comments | ❌ Not Implemented | |
| Admin Interface | ❌ Not Implemented | |
| Database Persistence | ❌ Not Implemented | |
| Pagination | ❌ Not Implemented | |
| Draft/Publish Workflow | ❌ Not Implemented | |
| RSS Feed | ❌ Not Implemented | |
| Post Scheduling | ❌ Not Implemented | |

---

## File Locations Reference

| File | Purpose |
|------|---------|
| `/src/app/blog/page.tsx` | Blog listing with mock posts array |
| `/src/app/blog/[postId]/page.tsx` | Individual post with mock data object |
| `/src/app/blog/loading.tsx` | Loading skeleton (currently empty) |
| `/prisma/schema.prisma` | Database schema (needs Post model) |
| `/src/lib/utils.ts` | Utility functions (Persian formatting) |
| `/public/` | Images and static assets |

---

## Example: Complete Blog Post Addition

To add a post about "Building with the New Support Hero":

**1. Get/create assets:**
- Create `/public/mlbb-support-guide.jpg` (featured image)
- Create `/public/author-avatar-5.jpg` (author image)

**2. Update `/src/app/blog/[postId]/page.tsx`:**

```typescript
"6": {
  id: "6",
  title: "راهنمای جامع: هیروی پشتیبانی جدید",
  excerpt: "یاد بگیرید چگونه می‌توانید با هیروی پشتیبانی جدید تیم خود را تقویت کنید.",
  author: {
    name: "فاطمه رضایی",
    role: "Support Main & Analyst",
    image: "/author-avatar-5.jpg",
    bio: "متخصص مکانیک های پشتیبانی و تیم‌ورک با 6 سال تجربه."
  },
  date: "۱۴۰۳/۰۱/۰۵",
  dateISO: "2024-03-25",
  readTime: "۱۲ دقیقه",
  category: "هیرو",
  image: "/mlbb-support-guide.jpg",
  tags: ["پشتیبانی", "هیرو جدید", "راهنمای", "تیم‌ورک"],
  content: `
    <h2>مقدمه</h2>
    <p>هیروی پشتیبانی جدید یکی از مهم‌ترین اضافات به بازی است...</p>
    <h2>مهارت‌های اصلی</h2>
    <p>مهارت اول...</p>
    <h2>بهترین بیلد</h2>
    <p>برای شروع خوب...</p>
  `
}
```

**3. Update `/src/app/blog/page.tsx` blogPosts array:**

```typescript
{
  id: "6",
  title: "راهنمای جامع: هیروی پشتیبانی جدید",
  excerpt: "یاد بگیرید چگونه می‌توانید با هیروی پشتیبانی جدید تیم خود را تقویت کنید.",
  author: {
    name: "فاطمه رضایی",
    image: "/author-avatar-5.jpg"
  },
  date: "۱۴۰۳/۰۱/۰۵",
  readTime: "۱۲ دقیقه",
  category: "هیرو",
  image: "/mlbb-support-guide.jpg",
  tags: ["پشتیبانی", "هیرو جدید", "راهنمای"]
}
```

**4. Push to production:**
```bash
pnpm build
pnpm start
```

Done! The post is live at `/blog/6`

---

## Troubleshooting

### Post Not Appearing
- Verify `id` matches in both files
- Check image paths exist in `/public/`
- Ensure no typos in the object

### Styling Issues
- Check RTL compatibility with new content
- Test on mobile (responsive design)
- Verify image aspect ratios

### SEO Not Updating
- Check metadata generation in `generateMetadata()` function
- Verify canonical URLs are correct
- Run `next build` to regenerate static pages