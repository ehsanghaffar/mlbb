import type { Metadata } from "next";
import { HeroHeader } from "@/components/hero/hero-header";
import { HeroMatchups } from "@/components/hero/hero-stats-table";
import { fetchLatestPatchRelease, fetchOwnHeroByName, fetchPatchChangesByHero } from "@mlbb/db/actions/own-api";
import { notFound } from "next/navigation";
import { HeroSchema, BreadcrumbSchema } from "@/components/seo/structured-data";

type Props = {
  params: Promise<{ hero_name: string }>;
};

// Dynamic metadata for hero pages - critical for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { hero_name } = await params;
  let hero = null;

  try {
    hero = await fetchOwnHeroByName(hero_name);
  } catch (error) {
    console.error("Failed to load hero metadata:", error);
    return {
      title: `${hero_name} - راهنمای هیرو | MLBB Hub`,
      description: "اطلاعات این هیرو در حال حاضر در دسترس نیست، لطفاً دوباره تلاش کنید.",
    };
  }

  if (!hero || !hero.data) {
    return {
      title: `${hero_name} - راهنمای هیرو | MLBB Hub`,
      description: "اطلاعات این هیرو در حال حاضر در دسترس نیست، لطفاً دوباره تلاش کنید.",
    };
  }

  const heroData = hero.data;
  const roleText = heroData.role?.join(" / ") || "";
  const laneText = heroData.lane?.join(" / ") || "";
  const tierText = heroData.tier || "";

  const title = `${heroData.hero_name} - بیلد، کانتر و راهنما | Tier ${tierText} | MLBB Hub`;
  const description = `راهنمای کامل ${heroData.hero_name} در موبایل لجندز 2025. بهترین بیلد، اسپل، امبلم، کانتر پیک و نکات بازی. نقش: ${roleText}. لاین: ${laneText}. تیر: ${tierText}. آمار و استراتژی حرفه‌ای.`;
  const canonicalUrl = `https://mlbbhub.ir/heroes/${hero_name}`;
  const heroImage = heroData.img_src || "https://mlbbhub.ir/hero-tier-og-image.jpeg";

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

  let hero = null;
  let errorMessage: string | null = null;

  try {
    hero = await fetchOwnHeroByName(hero_name);
  } catch (error) {
    console.error("Failed to load hero data:", error);
    errorMessage = "اطلاعات این هیرو در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";
  }

  if (!hero || !hero.data || hero.data.hero_name !== hero_name) {
    if (errorMessage) {
      return (
        <main className="flex-1 min-h-screen bg-background">
          <div className="max-w-350 mx-auto px-4 lg:px-8 py-12">
            <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-8 text-center text-amber-100">
              <h1 className="mb-4 text-2xl font-bold">اطلاعات قابل بارگذاری نیست</h1>
              <p className="text-sm text-amber-100/80">{errorMessage}</p>
            </div>
          </div>
        </main>
      );
    }

    return notFound();
  }

  const heroData = hero.data;
  const patchChanges = await fetchPatchChangesByHero(heroData.hero_name);
  const latestRelease = await fetchLatestPatchRelease();

  const breadcrumbs = [
    { name: "خانه", url: "https://mlbbhub.ir" },
    { name: "هیروها", url: "https://mlbbhub.ir/heroes" },
    { name: heroData.hero_name, url: `https://mlbbhub.ir/heroes/${hero_name}` },
  ];

  return (
    <>
      <HeroSchema hero={heroData} />
      <BreadcrumbSchema items={breadcrumbs} />

      <main className="flex-1 min-h-screen bg-background">
        <div className="max-w-350 mx-auto px-4 lg:px-8 py-6 space-y-6">
          <HeroHeader
            hero={heroData}
            patchChanges={patchChanges}
            releaseLabel={latestRelease?.label ?? "Session 42"}
          />
          <HeroMatchups hero={heroData} />
        </div>
      </main>
    </>
  );
}
