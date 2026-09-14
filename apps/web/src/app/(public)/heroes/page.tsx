import type { Metadata } from "next";
import { fetchMLBBHeroTierData } from "@mlbb/db/actions/mlbb-io";
import type { HeroTier } from "@mlbb/shared/types/mlbb.io";
import { HeroesDirectory } from "@/components/heroes/heroes-directory";

export const metadata: Metadata = {
  title: "لیست هیروها | MLBB Hub",
  description: "لیست کامل هیروهای موبایل لجندز با نقش، لاین و وضعیت متا.",
};

export default async function HeroesPage() {
  let heroes: HeroTier[] = [];
  let lastUpdated: string | Date = new Date().toISOString();
  let errorMessage: string | null = null;

  try {
    const response = await fetchMLBBHeroTierData();
    heroes = response.data?.heroes ?? [];
    lastUpdated = response.data?.lastUpdated ?? lastUpdated;
  } catch (error) {
    console.error("Failed to load heroes directory:", error);
    errorMessage = "اطلاعات هیروها در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";
  }

  return <HeroesDirectory heroes={heroes} lastUpdated={lastUpdated} errorMessage={errorMessage} />;
}
