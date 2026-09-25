import { heroesApi } from "@mlbb/api-client";
import { heroBatchInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryList } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(heroBatchInputSchema, {
      names: queryList(searchParams, "ids") ?? [],
    });
    const result = await heroesApi.getBatch(input);
    const failed = result.missingNames.length;

    return {
      heroes: result.heroes,
      count: result.heroes.length,
      ...(failed > 0 ? { failed } : {}),
    };
  });
}
