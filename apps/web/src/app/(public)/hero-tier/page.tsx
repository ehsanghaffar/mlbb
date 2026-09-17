import type { HeroTier } from "@mlbb/shared/types/mlbb-data";
import { fetchOwnHeroTierData, fetchLatestPatchRelease } from "@mlbb/db/actions/own-api";
import { HeroTierClient } from "@/components/hero-tier/hero-tier-client";

// SSR: Fetch data on the server for SEO - crawlers see full content immediately
export default async function HeroTierPage() {
  let heroes: { heroes: HeroTier[]; lastUpdated: string | Date } = {
    heroes: [],
    lastUpdated: new Date().toISOString(),
  };
  let patchRelease = null;
  let errorMessage: string | null = null;

  try {
    const data = await fetchOwnHeroTierData();
    patchRelease = await fetchLatestPatchRelease();
    heroes = data?.data ?? heroes;
  } catch (error) {
    console.error("Failed to load hero tier data:", error);
    errorMessage = "داده‌های رده‌بندی هیروها در حال حاضر در دسترس نیست. سایر بخش‌های سایت مانند وبلاگ همچنان کار می‌کنند.";
  }

  return (
    <main className="flex-1 min-h-screen">
      {errorMessage && (
        <div className="mx-auto max-w-350 px-4 py-4 lg:px-8">
          <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 px-6 py-4 text-sm text-amber-100">
            <p className="font-semibold">داده‌های رده‌بندی در دسترس نیستند.</p>
            <p className="mt-2 text-amber-100/80">{errorMessage}</p>
          </div>
        </div>
      )}
      <HeroTierClient
        initialHeroes={heroes.heroes}
        lastUpdate={heroes.lastUpdated}
        patchReleaseLabel={patchRelease?.label}
      />
    </main>
  );
}
