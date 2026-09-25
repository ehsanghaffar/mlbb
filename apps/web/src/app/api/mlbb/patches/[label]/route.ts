import { ApiNotFoundError, patchesApi } from "@mlbb/api-client";
import { patchReleaseInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryBoolean } from "@/lib/api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ label: string }> },
) {
  return executeRoute(async () => {
    const { label } = await params;
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(patchReleaseInputSchema, {
      label,
      includeChanges: queryBoolean(searchParams, "includeChanges"),
    });
    const patch = input.includeChanges
      ? await patchesApi.getByLabel({ label: input.label, includeChanges: true })
      : await patchesApi.getByLabel({ label: input.label, includeChanges: false });

    if (!patch) {
      throw new ApiNotFoundError();
    }

    return patch;
  });
}
