import { HeroSection } from "@/components/home/hero-section";
import { fetchMLBBHomeData } from "@/lib/actions/mlbb-io.actions";
import TopTiersHeroesCard from "@/components/home/top-tiers-heroes-card";
import { QuickStats } from "@/components/home/quick-stats";
import { FeatureSection } from "@/components/home/feature-section";
import { log } from "console";

export default async function Home() {
  const homeData = await fetchMLBBHomeData();
  log("h", homeData)

  return (
    <main className="flex-1">
      {/* Hero Section with full-width background */}
      <div className="relative overflow-hidden border-b border-white/5 bg-linear-to-b from-slate-900 via-slate-900/95 to-background pb-16 pt-8">
        <div className="mx-auto max-w-350 px-4 lg:px-8">
          <HeroSection />
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-350 space-y-12 px-4 py-12 lg:px-8">
        {/* Quick Stats Section */}
        <QuickStats
          topByWinRate={homeData.data.topHeroesByWinRate}
          topByPickRate={homeData.data.topHeroesByPickRate}
        />

        {/* Top Tier Heroes Section */}
        <section className="space-y-6">
          <div className="grid auto-rows-max grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <TopTiersHeroesCard heroes={homeData.data.topTierHeroes} />
          </div>
        </section>

        {/* Features Section */}
        <FeatureSection />
      </div>
    </main>
  );
}
