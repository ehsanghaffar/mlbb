import { heroesApi } from "@mlbb/api-client";
import { counterOptionsInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryValue } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(counterOptionsInputSchema, {
      limit: queryValue(searchParams, "limit"),
    });

    return heroesApi.getCounterOptions(input);
  });
}
