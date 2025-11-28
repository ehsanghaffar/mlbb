import { HeroHeader } from "@/components/hero/hero-header";
import { HeroMatchups } from "@/components/hero/hero-stats-table";
import { fetchSingleHero } from "@/lib/actions/heros.actions";
import { notFound } from "next/navigation";

export default async function HeroDetailPage({ params }: { params: Promise<{ hero_id: string }> }) {
  const { hero_id } = await params;

  const hero = await fetchSingleHero(parseInt(hero_id));

  if (hero === null || hero.id !== parseInt(hero_id)) {
    return notFound();
  }

  return (
    <main className="flex-1 min-h-screen bg-background">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6 space-y-6">
        <HeroHeader hero={hero} />
        <HeroMatchups hero={hero} />
      </div>
    </main>
  );
}
