import { heroesApi } from "@mlbb/api-client";
import { heroMatchupListInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryValue } from "@/lib/api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ hero: string }> },
) {
  return executeRoute(async () => {
    const { hero } = await params;
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(heroMatchupListInputSchema, {
      heroName: hero,
      relationType: queryValue(searchParams, "relationType"),
      sort: queryValue(searchParams, "sort"),
      cursor: queryValue(searchParams, "cursor"),
      limit: queryValue(searchParams, "limit"),
    });

    return heroesApi.getMatchups(input);
  });
}
