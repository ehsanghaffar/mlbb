import { HeroSection } from "@/components/hero-section";
import { FeatureCards } from "@/components/feature-cards";
import { fetchHerosByTier } from "@/lib/actions/heros.actions";
import { Suspense } from "react";

export default async function Home() {
  const metaHeros = fetchHerosByTier("SS");

  return (
    <main className="flex-1">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-12">
        <HeroSection />
        <Suspense
          fallback={<div>Loading...</div>}
        >
          <FeatureCards metaHeros={metaHeros} />
        </Suspense>
      </div>
    </main>
  );
}
