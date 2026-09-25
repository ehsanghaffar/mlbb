import { heroesApi } from "@mlbb/api-client";
import { heroListInputSchema } from "@mlbb/api-client/contracts";
import {
  executeRoute,
  parseRouteInput,
  queryList,
  queryValue,
} from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(heroListInputSchema, {
      search: queryValue(searchParams, "search"),
      roles: queryList(searchParams, "roles"),
      lanes: queryList(searchParams, "lanes"),
      tiers: queryList(searchParams, "tiers"),
      sort: queryValue(searchParams, "sort"),
      cursor: queryValue(searchParams, "cursor"),
      limit: queryValue(searchParams, "limit"),
    });

    return heroesApi.list(input);
  });
}
