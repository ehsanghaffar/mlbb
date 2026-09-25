import { heroesApi, patchesApi } from "@mlbb/api-client";
import type { HeroSummaryDto } from "@mlbb/api-client/contracts";

export interface TierRouteData {
  heroes: HeroSummaryDto[];
  lastUpdated: string;
}

export async function getTierRouteData(): Promise<TierRouteData> {
  const latestPatchPromise = patchesApi.getLatest();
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

  const latestPatch = await latestPatchPromise;

  return {
    heroes,
    lastUpdated: latestPatch?.captured_at ?? new Date().toISOString(),
  };
}
