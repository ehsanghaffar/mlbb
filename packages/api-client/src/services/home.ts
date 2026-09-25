import type {
  HomeHeroRateDto,
  HomeSummaryDto,
  HomeSummaryInput,
  HomeTopTierHeroDto,
} from "../contracts/home.ts";
import { homeSummaryInputSchema } from "../contracts/home.ts";
import type { HeroSummaryDto } from "../contracts/heroes.ts";
import type { StatisticLeaderDto } from "../contracts/statistics.ts";
import { parseInput } from "../internal/service.ts";
import { heroesApi } from "./heroes.ts";
import { patchesApi } from "./patches.ts";
import { statisticsApi } from "./statistics.ts";

async function getSummary(
  input: HomeSummaryInput = {},
): Promise<HomeSummaryDto> {
  const parsedInput = parseInput(homeSummaryInputSchema, input);
  const leaderboardsPromise =
    parsedInput.rankId !== undefined && parsedInput.timeframeId !== undefined
      ? Promise.all([
          statisticsApi.getLeaders({
            rankId: parsedInput.rankId,
            timeframeId: parsedInput.timeframeId,
            metric: "pick_rate",
            limit: 6,
          }),
          statisticsApi.getLeaders({
            rankId: parsedInput.rankId,
            timeframeId: parsedInput.timeframeId,
            metric: "win_rate",
            limit: 6,
          }),
        ])
      : Promise.resolve([[], []] as const);

  const [heroPage, latestPatch, [pickLeaders, winLeaders]] = await Promise.all([
    heroesApi.list({
      tiers: ["S", "SS"],
      sort: "score_desc",
      limit: 6,
    }),
    patchesApi.getLatest(),
    leaderboardsPromise,
  ]);

  return {
    topHeroesByPickRate: pickLeaders.map(mapHeroRate),
    topHeroesByWinRate: winLeaders.map(mapHeroRate),
    topItems: [],
    latestPosts: [],
    topTierHeroes: heroPage.items.map(mapTopTierHero),
    currentMetaHeroes: [],
    latestPatch,
    recommendedHero: null,
    recommendedItem: null,
  };
}

function mapHeroRate(leader: StatisticLeaderDto): HomeHeroRateDto {
  return {
    id: leader.hero_id,
    hero_name: leader.hero_name,
    img_src: leader.img_src,
    pick_rate: leader.pick_rate,
    win_rate: leader.win_rate,
  };
}

function mapTopTierHero(hero: HeroSummaryDto): HomeTopTierHeroDto {
  return {
    id: hero.hero_id,
    hero_name: hero.hero_name,
    img_src: hero.img_src,
    tier: hero.tier,
    score: hero.score,
  };
}

export const homeApi = {
  getSummary,
} as const;
