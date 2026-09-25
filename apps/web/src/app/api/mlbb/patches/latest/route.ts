import { ApiNotFoundError, patchesApi } from "@mlbb/api-client";
import { patchLatestInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryBoolean } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(patchLatestInputSchema, {
      includeChanges: queryBoolean(searchParams, "includeChanges"),
    });
    const patch = input.includeChanges
      ? await patchesApi.getLatest({ includeChanges: true })
      : await patchesApi.getLatest({ includeChanges: false });

    if (!patch) {
      throw new ApiNotFoundError();
    }

    return patch;
  });
}
