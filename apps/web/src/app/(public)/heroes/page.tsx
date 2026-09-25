import type { Metadata } from "next";
import { getHeroDirectory } from "@/lib/server/data";
import type { HeroSummaryDto } from "@mlbb/api-client/contracts";
import { HeroesDirectory } from "@/components/heroes/heroes-directory";

export const metadata: Metadata = {
  title: "لیست هیروها | MLBB Hub",
  description: "لیست کامل هیروهای موبایل لجندز با نقش، لاین و وضعیت متا.",
};

export default async function HeroesPage() {
  let heroes: HeroSummaryDto[] = [];
  let lastUpdated: string | Date = new Date().toISOString();
  let errorMessage: string | null = null;

  try {
    heroes = await getHeroDirectory();
    lastUpdated = new Date().toISOString();
  } catch (error) {
    console.error("Failed to load heroes directory:", error);
    errorMessage =
      "اطلاعات هیروها در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";
  }

  return (
    <HeroesDirectory
      heroes={heroes}
      lastUpdated={lastUpdated}
      errorMessage={errorMessage}
    />
  );
}
