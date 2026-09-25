import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";
import type {
  CounterOptionDto,
  EmblemDto,
  HeroSummaryDto,
  HomeSummaryDto,
} from "@mlbb/api-client/contracts";
async function loadPages() {
  const [home, tier, counterPick, emblem] = await Promise.all([
    import("@/app/page"),
    import("@/app/(public)/hero-tier/page"),
    import("@/app/(public)/counter-pick/page"),
    import("@/app/(public)/emblem/page"),
  ]);

  return {
    HomePage: home.default,
    TierPage: tier.default,
    CounterPickPage: counterPick.default,
    EmblemPage: emblem.default,
  };
}

jest.mock("@/lib/server/data", () => ({
  getHomeSummary: jest.fn(),
  getTierPageData: jest.fn(),
  getCounterOptions: jest.fn(),
  getEmblems: jest.fn(),
}));

jest.mock("@/components/home/hero-section", () => ({
  HeroSection: ({
    patchReleaseLabel,
  }: {
    patchReleaseLabel?: string | null;
  }) => <div data-testid="hero" data-patch={patchReleaseLabel ?? ""} />,
}));

jest.mock("@/components/home/quick-stats", () => ({
  QuickStats: ({ topByWinRate }: { topByWinRate: unknown[] }) => (
    <div data-testid="quick-stats" data-count={topByWinRate.length} />
  ),
}));

jest.mock("@/components/home/top-tiers-heroes-card", () => ({
  __esModule: true,
  default: ({ heroes }: { heroes: unknown[] }) => (
    <div data-testid="top-tier" data-count={heroes.length} />
  ),
}));

jest.mock("@/components/home/feature-section", () => ({
  FeatureSection: () => <div data-testid="features" />,
}));

jest.mock("@/components/hero-tier/hero-tier-client", () => ({
  HeroTierClient: ({
    initialHeroes,
    errorMessage,
  }: {
    initialHeroes: unknown[];
    errorMessage: string | null;
  }) => (
    <div
      data-testid="tier-client"
      data-count={initialHeroes.length}
      data-error={errorMessage ?? ""}
    />
  ),
}));

jest.mock("@/components/counter-pick/counter-pick-client", () => ({
  CounterPickClient: ({
    heroes,
    errorMessage,
  }: {
    heroes: unknown[];
    errorMessage: string | null;
  }) => (
    <div
      data-testid="counter-client"
      data-count={heroes.length}
      data-error={errorMessage ?? ""}
    />
  ),
}));

jest.mock("@/components/emblem/emblem-directory", () => ({
  EmblemDirectory: ({
    emblems,
    errorMessage,
  }: {
    emblems: EmblemDto[];
    errorMessage: string | null;
  }) => (
    <div
      data-testid="emblem-directory"
      data-count={emblems.length}
      data-error={errorMessage ?? ""}
    />
  ),
}));

type DataModule = typeof import("@/lib/server/data");
const data = jest.requireMock("@/lib/server/data") as {
  getHomeSummary: jest.MockedFunction<DataModule["getHomeSummary"]>;
  getTierPageData: jest.MockedFunction<DataModule["getTierPageData"]>;
  getCounterOptions: jest.MockedFunction<DataModule["getCounterOptions"]>;
  getEmblems: jest.MockedFunction<DataModule["getEmblems"]>;
};

const hero: HeroSummaryDto = {
  hero_id: 1,
  hero_name: "Miya",
  img_src: "/miya.png",
  role: ["Marksman"],
  lane: ["Gold Lane"],
  speciality: ["Burst"],
  tier: "S",
  previous_tier: "A",
  score: 95,
};

const counterOption: CounterOptionDto = {
  id: hero.hero_id,
  hero_name: hero.hero_name,
  img_src: hero.img_src,
  role: hero.role,
  lane: hero.lane,
  tier: hero.tier,
  score: hero.score,
  counters: [],
};

const emblem: EmblemDto = {
  id: 1,
  name: "Emblem One",
  imgSrc: "/emblem-one.png",
  attributes: [{ label: "Cooldown", value: "5%" }],
};

const emptyHome: HomeSummaryDto = {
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

beforeEach(() => {
  jest.clearAllMocks();
});

describe("server-rendered page states", () => {
  it("renders home from the service without requiring statistic scope", async () => {
    const { HomePage } = await loadPages();
    data.getHomeSummary.mockResolvedValue(emptyHome);

    const markup = renderToStaticMarkup(await HomePage());

    expect(data.getHomeSummary).toHaveBeenCalledTimes(1);
    expect(markup).toContain('data-count="0"');
    expect(markup).not.toContain("داده‌ها در دسترس نیستند");
  });

  it("preserves the home failure state", async () => {
    const { HomePage } = await loadPages();
    data.getHomeSummary.mockRejectedValue(new Error("database unavailable"));

    const markup = renderToStaticMarkup(await HomePage());

    expect(markup).toContain("داده‌ها در دسترس نیستند");
    expect(markup).toContain('data-count="0"');
  });

  it("renders canonical tier data and its patch label", async () => {
    const { TierPage } = await loadPages();
    data.getTierPageData.mockResolvedValue({
      heroes: [hero],
      lastUpdated: "2026-09-25T00:00:00.000Z",
      patchReleaseLabel: "Patch 42",
    });

    const markup = renderToStaticMarkup(await TierPage());

    expect(markup).toContain('data-count="1"');
    expect(markup).toContain('data-error=""');
  });

  it("preserves empty and failed tier states", async () => {
    const { TierPage } = await loadPages();
    data.getTierPageData.mockResolvedValueOnce({
      heroes: [],
      lastUpdated: "2026-09-25T00:00:00.000Z",
      patchReleaseLabel: null,
    });
    const emptyMarkup = renderToStaticMarkup(await TierPage());

    data.getTierPageData.mockRejectedValueOnce(
      new Error("database unavailable"),
    );
    const failedMarkup = renderToStaticMarkup(await TierPage());

    expect(emptyMarkup).toContain('data-count="0"');
    expect(failedMarkup).toContain("داده‌های رده‌بندی در دسترس نیستند");
  });

  it("renders counter options and preserves empty and failed states", async () => {
    const { CounterPickPage } = await loadPages();
    data.getCounterOptions.mockResolvedValueOnce([counterOption]);
    const successMarkup = renderToStaticMarkup(await CounterPickPage());

    data.getCounterOptions.mockResolvedValueOnce([]);
    const emptyMarkup = renderToStaticMarkup(await CounterPickPage());

    data.getCounterOptions.mockRejectedValueOnce(
      new Error("database unavailable"),
    );
    const failedMarkup = renderToStaticMarkup(await CounterPickPage());

    expect(successMarkup).toContain('data-count="1"');
    expect(emptyMarkup).toContain('data-count="0"');
    expect(failedMarkup).toContain(
      'data-error="اطلاعات کانتر پیک در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید."',
    );
  });

  it("renders canonical emblems and preserves empty and failed states", async () => {
    const { EmblemPage } = await loadPages();
    data.getEmblems.mockResolvedValueOnce([emblem]);
    const successMarkup = renderToStaticMarkup(await EmblemPage());

    data.getEmblems.mockResolvedValueOnce([]);
    const emptyMarkup = renderToStaticMarkup(await EmblemPage());

    data.getEmblems.mockRejectedValueOnce(new Error("database unavailable"));
    const failedMarkup = renderToStaticMarkup(await EmblemPage());

    expect(successMarkup).toContain('data-count="1"');
    expect(emptyMarkup).toContain('data-count="0"');
    expect(failedMarkup).toContain(
      'data-error="اطلاعات امبلم‌ها در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید."',
    );
  });
});
