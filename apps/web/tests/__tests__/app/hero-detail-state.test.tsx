import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";
import type {
  HeroDetailDto,
  HeroPageDataDto,
} from "@mlbb/api-client/contracts";
async function loadHeroPage() {
  return import("@/app/(public)/heroes/[hero_name]/page");
}

jest.mock("@/lib/server/data", () => ({
  getHeroPageData: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

jest.mock("@/components/hero/hero-header", () => ({
  HeroHeader: ({ hero }: { hero: HeroDetailDto }) => (
    <div data-testid="hero-header" data-name={hero.hero_name} />
  ),
}));

jest.mock("@/components/hero/hero-stats-table", () => ({
  HeroMatchups: () => <div data-testid="hero-matchups" />,
}));

jest.mock("@/components/seo/structured-data", () => ({
  HeroSchema: ({ hero }: { hero: HeroDetailDto }) => (
    <div data-testid="hero-schema" data-name={hero.hero_name} />
  ),
  BreadcrumbSchema: () => <div data-testid="breadcrumbs" />,
}));

type DataModule = typeof import("@/lib/server/data");
const data = jest.requireMock("@/lib/server/data") as {
  getHeroPageData: jest.MockedFunction<DataModule["getHeroPageData"]>;
};

const hero: HeroDetailDto = {
  id: 1,
  hero_name: "Miya",
  channel_id: 1,
  img_src: "/miya.png",
  role: ["Marksman"],
  lane: ["Gold Lane"],
  speciality: ["Burst"],
  tier: "S",
  previous_tier: "A",
  score: 95,
  statistics: [],
  counters: [],
  weakAgainst: [],
  synergies: [],
  skills: [],
  extraSkills: [],
  ranks: [],
  discussionPosts: [],
  relatedHeroes: [],
  guides: [],
  primary_role: "Marksman",
  ban_rate: null,
  contested: null,
  lore: null,
  region: null,
  releaseDate: null,
  priceGold: null,
  priceDiamond: null,
  damageType: null,
  basicAttackType: null,
  skillResource: null,
  baseStats: null,
  ratings: null,
  statsLevel15: null,
  statsGrowth: null,
  tierScore: 95,
  tierBanRate: null,
  insight: null,
  statisticsUpdatedAt: null,
};

const pageData: HeroPageDataDto = {
  hero,
  latestPatch: null,
  patchChanges: [],
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("hero detail page states", () => {
  it("loads a case-insensitive hero name for metadata and rendering", async () => {
    const { default: HeroDetailPage, generateMetadata } = await loadHeroPage();
    data.getHeroPageData.mockResolvedValue(pageData);
    const params = Promise.resolve({ hero_name: "mIya" });

    const metadata = await generateMetadata({ params });
    const markup = renderToStaticMarkup(await HeroDetailPage({ params }));

    expect(data.getHeroPageData).toHaveBeenNthCalledWith(1, "mIya");
    expect(data.getHeroPageData).toHaveBeenNthCalledWith(2, "mIya");
    expect(metadata.title).toContain("Miya");
    expect(metadata.title).not.toContain("بیلد");
    expect(metadata.description).not.toContain("2025");
    expect(metadata.description).toContain("مهارت‌ها");
    expect(metadata.alternates?.canonical).toBe(
      "https://mlbbhub.ir/heroes/Miya",
    );
    expect(markup).toContain('data-name="Miya"');
  });

  it("uses not-found behavior for a missing hero", async () => {
    const { default: HeroDetailPage } = await loadHeroPage();
    data.getHeroPageData.mockResolvedValue({
      hero: null,
      latestPatch: null,
      patchChanges: [],
    });
    const params = Promise.resolve({ hero_name: "Missing" });

    await expect(HeroDetailPage({ params })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("keeps the database failure state instead of reporting not-found", async () => {
    const { default: HeroDetailPage } = await loadHeroPage();
    const error = jest
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    data.getHeroPageData.mockRejectedValue(new Error("database unavailable"));
    const params = Promise.resolve({ hero_name: "Miya" });

    const markup = renderToStaticMarkup(await HeroDetailPage({ params }));

    expect(markup).toContain("اطلاعات قابل بارگذاری نیست");
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
