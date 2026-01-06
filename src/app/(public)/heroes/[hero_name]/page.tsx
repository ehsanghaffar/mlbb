import { HeroHeader } from "@/components/hero/hero-header";
import { HeroMatchups } from "@/components/hero/hero-stats-table";
import { fetchSingleHeroFromMLBBIO } from "@/lib/actions/mlbb-io.actions";
import { notFound } from "next/navigation";

export default async function HeroDetailPage({ params }: { params: Promise<{ hero_name: string }> }) {
  const { hero_name } = await params;

  const hero = await fetchSingleHeroFromMLBBIO(hero_name);


  if (hero === null || hero.data.hero_name !== hero_name) {
    return notFound();
  }

  return (
    <main className="flex-1 min-h-screen bg-background">
      <div className="max-w-350 mx-auto px-4 lg:px-8 py-6 space-y-6">
        <HeroHeader hero={hero.data} />
        <HeroMatchups hero={hero.data} />
      </div>
    </main>
  );
}
