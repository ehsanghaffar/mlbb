import { HeroSection } from "@/components/hero-section";
import { fetchMLBBHomeData } from "@/lib/actions/mlbb-io.actions";
import TopTiersHeroesCard from "@/components/home/top-tiers-heroes-card";

export default async function Home() {
  const homeData = await fetchMLBBHomeData();

  return (
    <main className="flex-1">
      <div className="max-w-350 mx-auto px-4 lg:px-8 py-12 space-y-12">
        <HeroSection />
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
            <TopTiersHeroesCard heroes={homeData.data.topTierHeroes} />
          </div>
        </section>
      </div>
    </main>
  );
}
