import type { Metadata } from "next";
import { HeroHeader } from "@/components/hero/hero-header";
import { HeroMatchups } from "@/components/hero/hero-stats-table";
import { fetchSingleHeroFromMLBBIO } from "@/lib/actions/mlbb-io.actions";
import { notFound } from "next/navigation";
import { HeroSchema, BreadcrumbSchema } from "@/components/seo/structured-data";

type Props = {
  params: Promise<{ hero_name: string }>;
};

// Dynamic metadata for hero pages - critical for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hero_name } = await params;
  const hero = await fetchSingleHeroFromMLBBIO(hero_name);

  if (!hero || !hero.data) {
    return {
      title: "هیرو یافت نشد | MLBB Hub",
      description: "صفحه مورد نظر یافت نشد",
    };
  }

  const heroData = hero.data;
  const roleText = heroData.role?.join(" / ") || "";
  const laneText = heroData.lane?.join(" / ") || "";
  const tierText = heroData.tier || "";

  // SEO-optimized title with primary keywords
  const title = `${heroData.hero_name} - بیلد، کانتر و راهنما | Tier ${tierText} | MLBB Hub`;

  // Comprehensive description with keywords
  const description = `راهنمای کامل ${heroData.hero_name} در موبایل لجندز 2025. بهترین بیلد، اسپل، امبلم، کانتر پیک و نکات بازی. نقش: ${roleText}. لاین: ${laneText}. تیر: ${tierText}. آمار و استراتژی حرفه‌ای.`;

  const canonicalUrl = `https://mlbbhub.ir/heroes/${hero_name}`;
  const heroImage = heroData.img_src || "https://mlbbhub.ir/mlbbhub.png";

  return {
    title,
    description,
    keywords: [
      heroData.hero_name,
      `${heroData.hero_name} موبایل لجندز`,
      `بیلد ${heroData.hero_name}`,
      `کانتر ${heroData.hero_name}`,
      `راهنمای ${heroData.hero_name}`,
      `${heroData.hero_name} MLBB`,
      `${heroData.hero_name} build`,
      `${heroData.hero_name} counter`,
      "Mobile Legends",
      "MLBB",
      roleText,
      laneText,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      title: `${heroData.hero_name} - راهنما و بیلد کامل | MLBB Hub`,
      description,
      url: canonicalUrl,
      siteName: "MLBB Hub",
      images: [
        {
          url: heroImage,
          width: 400,
          height: 400,
          alt: `${heroData.hero_name} - هیرو موبایل لجندز`,
        },
      ],
      locale: "fa_IR",
    },
    twitter: {
      card: "summary_large_image",
      title: `${heroData.hero_name} - راهنما و بیلد | MLBB Hub`,
      description,
      images: [heroImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function HeroDetailPage({ params }: Props) {
  const { hero_name } = await params;

  const hero = await fetchSingleHeroFromMLBBIO(hero_name);


  if (hero === null || hero.data.hero_name !== hero_name) {
    return notFound();
  }

  const heroData = hero.data;

  // Breadcrumbs for SEO context
  const breadcrumbs = [
    { name: "خانه", url: "https://mlbbhub.ir" },
    { name: "هیروها", url: "https://mlbbhub.ir/heroes" },
    { name: heroData.hero_name, url: `https://mlbbhub.ir/heroes/${hero_name}` },
  ];

  return (
    <>
      {/* Structured Data for SEO */}
      <HeroSchema hero={heroData} />
      <BreadcrumbSchema items={breadcrumbs} />

      <main className="flex-1 min-h-screen bg-background">
        <div className="max-w-350 mx-auto px-4 lg:px-8 py-6 space-y-6">
          <HeroHeader hero={heroData} />
          <HeroMatchups hero={heroData} />
        </div>
      </main>
    </>
  );
}
