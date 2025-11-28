import { HeroSection } from "@/components/hero-section";
import { FeatureCards } from "@/components/feature-cards";
import { fetchHerosByTier } from "@/lib/actions/heros.actions";
import { Suspense } from "react";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { Tier } from "@/types/hero";

export default async function Home() {
  const metaHeros = fetchHerosByTier(Tier.Ss);

  return (
    <main className="flex-1">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-12">
        <HeroSection />
        <Suspense fallback={<LoadingSkeleton variant="card" count={6} />}>
          <FeatureCards metaHeros={metaHeros} />
        </Suspense>
      </div>
    </main>
  );
}
