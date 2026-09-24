/**
 * Structured Data Components for SEO
 *
 * These JSON-LD schemas help search engines understand your content better,
 * potentially leading to rich snippets in search results.
 */

import { HeroTier } from "@mlbb/shared/types/mlbb-data";

// WebSite Schema - for the main site
export function WebsiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MLBB Hub",
    alternateName: "مرجع فارسی موبایل لجندز",
    url: "https://mlbbhub.ir",
    description: "مرجع فارسی موبایل لجندز - بیلدها، آمار، استراتژی و راهنمای هیروها",
    inLanguage: ["fa", "en"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://mlbbhub.ir/heroes/{search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
    publisher: {
      "@type": "Organization",
      name: "MLBB Hub",
      logo: {
        "@type": "ImageObject",
        url: "https://mlbbhub.ir/mlbbhub.png",
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ItemList Schema - for tier lists (helps Google show ranked lists)

// interface TierlistArray {
//   heroes: TierListItem[]
//   lastUpdated: string;
// }

// interface TierListItem {
//   hero_name: string;
//   tier: string;
//   img_src?: string;
//   score?: number;
// }

interface TierListSchemaProps {
  heroes: HeroTier[]
}

export function TierListSchema({ heroes }: TierListSchemaProps) {
  
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "رده‌بندی هیروهای موبایل لجندز - MLBB Tier List 2025",
    description: "بهترین هیروهای موبایل لجندز بر اساس متای فعلی، نرخ برد و انتخاب. Tier SS, S, A, B, C",
    url: "https://mlbbhub.ir/hero-tier",
    numberOfItems: heroes?.length || 0,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: heroes.slice(0, 50).map((hero, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: hero.hero_name,
      description: `${hero.hero_name} - Tier ${hero.tier}${hero.score ? ` - Score: ${hero.score}` : ""}`,
      url: `https://mlbbhub.ir/heroes/${hero.hero_name}`,
      image: hero.img_src,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// Hero Page Schema - VideoGame Character
interface HeroSchemaProps {
  hero: {
    hero_name: string;
    role?: string[];
    lane?: string[];
    tier?: string;
    img_src?: string;
    speciality?: string[];
    win_rate?: number;
    pick_rate?: number;
  };
}

export function HeroSchema({ hero }: HeroSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "VideoGameCharacter",
    name: hero.hero_name,
    description: `${hero.hero_name} - هیرو ${hero.role?.join(" / ")} در موبایل لجندز. لاین: ${hero.lane?.join(" / ")}. تیر: ${hero.tier}`,
    image: hero.img_src,
    url: `https://mlbbhub.ir/heroes/${hero.hero_name}`,
    gameLocation: hero.lane?.join(", "),
    additionalType: hero.role?.join(", "),
    isPartOf: {
      "@type": "VideoGame",
      name: "Mobile Legends: Bang Bang",
      alternateName: "MLBB",
      gamePlatform: ["Android", "iOS"],
      genre: "MOBA",
      url: "https://m.mobilelegends.com",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// Article/BlogPosting Schema - for blog posts
interface ArticleSchemaProps {
  title: string;
  description: string;
  author: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
  url: string;
  category?: string;
}

export function ArticleSchema({
  title,
  description,
  author,
  datePublished,
  dateModified,
  image,
  url,
  category,
}: ArticleSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    author: {
      "@type": "Person",
      name: author,
    },
    publisher: {
      "@type": "Organization",
      name: "MLBB Hub",
      logo: {
        "@type": "ImageObject",
        url: "https://mlbbhub.ir/mlbbhub.png",
      },
    },
    datePublished,
    dateModified: dateModified || datePublished,
    image: image || "https://mlbbhub.ir/mlbbhub.png",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    articleSection: category || "Gaming",
    inLanguage: "fa",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ArticleSchema for BlogPost object
interface BlogPost {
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
  content: string;
  contentHtml: string;
  readingTime: string;
}

export function ArticleSchemaPost({ post }: { post: BlogPost }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    author: {
      "@type": "Person",
      name: post.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: "MLBB Hub",
      logo: {
        "@type": "ImageObject",
        url: "https://mlbbhub.ir/mlbbhub.png",
      },
    },
    datePublished: post.date,
    dateModified: post.date,
    image: post.image || "https://mlbbhub.ir/mlbbhub.png",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://mlbbhub.ir/blog/${post.slug}`,
    },
    articleSection: post.category || "Gaming",
    inLanguage: "fa",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// HowTo Schema - for game guides
interface HowToStep {
  name: string;
  text: string;
  image?: string;
}

interface HowToSchemaProps {
  name: string;
  description: string;
  steps: HowToStep[];
  image?: string;
  totalTime?: string;
}

export function HowToSchema({
  name,
  description,
  steps,
  image,
  totalTime,
}: HowToSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    image: image || "https://mlbbhub.ir/mlbbhub.png",
    totalTime: totalTime || "PT10M",
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      image: step.image,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// FAQ Schema - for FAQ sections
interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSchemaProps {
  items: FAQItem[];
}

export function FAQSchema({ items }: FAQSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// BreadcrumbList Schema - for navigation context
interface BreadcrumbItem {
  name: string;
  url: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}