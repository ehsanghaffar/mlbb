import { fetchMLBBHeroTierData } from "@/lib/actions/mlbb-io.actions";
import { HeroTierClient } from "@/components/hero-tier/hero-tier-client";

// SSR: Fetch data on the server for SEO - crawlers see full content immediately
export default async function HeroTierPage() {
  const data = await fetchMLBBHeroTierData();
  const heroes = data?.data || [];

  return (
    <main className="flex-1 min-h-screen">
      <HeroTierClient initialHeroes={heroes.heroes} lastUpdate={heroes.lastUpdated} />
    </main>
  );
}
