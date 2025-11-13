import { HeroSection } from "@/components/hero-section";
import { FeatureCards } from "@/components/feature-cards";
import { Suspense } from "react";
import { LoadingSkeleton } from "@/components/loading-skeleton";
const URL = process.env.URL
export default async function Home() {


  const response = await fetch(`${URL}/api/heroes/tier`)
  const metaHeros = await response.json()
  console.log(metaHeros);



  return (
    <main className="flex-1">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-12">
        <HeroSection />
        <Suspense
          fallback={<LoadingSkeleton variant="card" count={6} />}
        >
          <FeatureCards metaHeros={metaHeros.data} />
        </Suspense>
      </div>
    </main>
  );
}
