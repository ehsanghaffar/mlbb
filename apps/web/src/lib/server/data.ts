import { emblemsApi, heroesApi, homeApi, patchesApi } from "@mlbb/api-client";
import type {
  EmblemDto,
  HeroSummaryDto,
} from "@mlbb/api-client/contracts";
import { cache } from "react";

async function getAllHeroSummaries(): Promise<HeroSummaryDto[]> {
  const heroes: HeroSummaryDto[] = [];
  let cursor: string | undefined;

  do {
    const page = await heroesApi.list({
      limit: 200,
      sort: "score_desc",
      cursor,
    });
    heroes.push(...page.items);
    cursor = page.nextCursor ?? undefined;
  } while (cursor);

  return heroes;
}

export const getHomeSummary = cache(() => homeApi.getSummary());

export const getTierPageData = cache(async () => {
  const [heroes, latestPatch] = await Promise.all([
    getAllHeroSummaries(),
    patchesApi.getLatest(),
  ]);

  return {
    heroes,
    lastUpdated: latestPatch?.captured_at ?? new Date().toISOString(),
    patchReleaseLabel: latestPatch?.label ?? null,
  };
});

export const getHeroDirectory = cache(getAllHeroSummaries);

export const getHeroPageData = cache((hero: string) =>
  heroesApi.getPageData({ hero }),
);

export const getCounterOptions = cache(() =>
  heroesApi.getCounterOptions({ limit: 200 }),
);

export const getEmblems = cache(async () => {
  const emblems: EmblemDto[] = [];
  let cursor: string | undefined;

  do {
    const page = await emblemsApi.list({ limit: 200, cursor });
    emblems.push(...page.items);
    cursor = page.nextCursor ?? undefined;
  } while (cursor);

  return emblems;
});
