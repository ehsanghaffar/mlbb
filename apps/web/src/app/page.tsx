import { HeroSection } from "@/components/home/hero-section";
import { fetchOwnHomeData, fetchLatestPatchRelease } from "@mlbb/db/actions/own-api";
import TopTiersHeroesCard from "@/components/home/top-tiers-heroes-card";
import { QuickStats } from "@/components/home/quick-stats";
import { FeatureSection } from "@/components/home/feature-section";

export default async function Home() {
  let homeData = null;
  let patchRelease = null;
  let errorMessage: string | null = null;

  try {
    homeData = await fetchOwnHomeData();
    patchRelease = await fetchLatestPatchRelease();
  } catch (error) {
    console.error("Failed to load home data:", error);
    errorMessage = "داده‌های صفحه اصلی در حال حاضر در دسترس نیست. سایر بخش‌های سایت مانند وبلاگ همچنان کار می‌کنند.";
  }

  const safeData = homeData?.data ?? {
    topHeroesByPickRate: [],
    topHeroesByWinRate: [],
    topItems: [],
    latestPosts: [],
    topTierHeroes: [],
    currentMetaHeroes: [],
  };

  return (
    <main className="flex-1">
      {/* Hero Section with full-width background */}
      <div className="relative overflow-hidden border-b border-white/8 bg-[#08111f] pb-12 pt-8 sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
          <HeroSection
            recommendedHero={safeData.topTierHeroes[0]}
            recommendedHeroRate={safeData.topHeroesByWinRate[0]}
            patchReleaseLabel={patchRelease?.label}
          />
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-350 space-y-10 px-4 py-8 pb-28 sm:space-y-12 sm:px-6 sm:py-12 lg:px-8">
        {errorMessage && (
          <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 px-6 py-4 text-sm text-amber-100">
            <p className="font-semibold">داده‌ها در دسترس نیستند.</p>
            <p className="mt-2 text-amber-100/80">{errorMessage}</p>
          </div>
        )}

        {/* Quick Stats Section */}
        <QuickStats
          topByWinRate={safeData.topHeroesByWinRate}
          topByPickRate={safeData.topHeroesByPickRate}
        />

        {/* Top Tier Heroes Section */}
        <section className="space-y-6">
          <div className="grid auto-rows-max grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <TopTiersHeroesCard heroes={safeData.topTierHeroes} />
          </div>
        </section>

        {/* Features Section */}
        <FeatureSection />
      </div>
    </main>
  );
}
