import { HeroSection } from "@/components/hero-section";
import { FeatureCards } from "@/components/feature-cards";
import { fetchHerosByTier } from "@/lib/actions/heros.actions";

export default async function Home() {

  const metaHeros = await fetchHerosByTier("SS")

  return (

        <main className="flex-1">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-12">
            {/* Hero section with title and navigation */}
            <HeroSection />

            <FeatureCards metaHeros={metaHeros} />
          </div>
        </main>
  );
}
