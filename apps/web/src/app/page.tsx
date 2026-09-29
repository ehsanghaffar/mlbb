import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@mlbb/shared/blog";
import { MetaBoard } from "@/components/home/meta-board";
import { ToolRail } from "@/components/home/tool-rail";
import { GuideFeed } from "@/components/home/guide-feed";
import { getHeroDirectory, getHomeSummary } from "@/lib/server/data";

export const metadata: Metadata = {
  title: "MLBB Hub | رده‌بندی هیروها، کانتر پیک و متای موبایل لجندز",
  description:
    "نرخ برد، نرخ انتخاب و رده‌بندی هیروهای موبایل لجندز در پچ جاری. هیروی حریف را پیدا کن و کانتر مناسبش را ببین.",
  alternates: { canonical: "https://mlbbhub.ir" },
};

const EMPTY_HOME = {
  topHeroesByPickRate: [],
  topHeroesByWinRate: [],
  topItems: [],
  latestPosts: [],
  topTierHeroes: [],
  currentMetaHeroes: [],
  latestPatch: null,
  recommendedHero: null,
  recommendedItem: null,
};

async function getLatestGuides() {
  try {
    const posts = await getAllPosts({ published: true });
    return posts
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 3);
  } catch (error) {
    console.error("Failed to load homepage guides:", error);
    return [];
  }
}

/* Leaderboards only cover a slice of the roster, so tiers and roles have to
   come from the full hero list. Kept independent so a failure here still
   renders the rest of the page. */
async function getHeroIndex() {
  try {
    const heroes = await getHeroDirectory();
    return new Map(
      heroes.map((hero) => [
        hero.hero_id,
        { tier: hero.tier, role: hero.role[0] ?? "" },
      ]),
    );
  } catch (error) {
    console.error("Failed to load hero metadata for the homepage:", error);
    return new Map<number, { tier: string; role: string }>();
  }
}

export default async function Home() {
  const [homeData, heroMeta, guides] = await Promise.all([
    getHomeSummary().catch((error) => {
      console.error("Failed to load home data:", error);
      return null;
    }),
    getHeroIndex(),
    getLatestGuides(),
  ]);

  const data = homeData ?? EMPTY_HOME;
  const dataUnavailable = homeData === null;

  return (
    <main className="flex-1 pb-16 md:pb-0">
      <MetaBoard
        byWinRate={data.topHeroesByWinRate}
        byPickRate={data.topHeroesByPickRate}
        heroMeta={heroMeta}
        patchLabel={data.latestPatch?.label ?? null}
        updatedAt={data.latestPatch?.captured_at ?? null}
      />

      {dataUnavailable ? (
        <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
          <p className="dc-notice" role="status">
            <strong className="font-semibold text-dc-sand">
              آمار زنده در دسترس نیست.
            </strong>{" "}
            <span className="text-dc-muted">
              رده‌بندی و کانتر پیک موقتاً خالی‌اند؛ وبلاگ و راهنماها مثل همیشه
              کار می‌کنند.
            </span>
          </p>
        </div>
      ) : null}

      <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        <ToolRail />
        <GuideFeed posts={guides} />

        <section className="dc-section">
          <h2 className="text-[clamp(1.75rem,4vw,2.5rem)] leading-tight font-bold text-dc-sand">
            حریفت هیروش رو رو لو داد؟!
          </h2>
          <p className="dc-prose mt-4">
            همان هیرو را انتخاب کن تا ببینی چه کسی مقابلش جواب می‌دهد.
          </p>
          <Link href="/counter-pick" className="dc-btn dc-btn-primary mt-7">
            باز کردن کانتر پیک
          </Link>
        </section>
      </div>
    </main>
  );
}
