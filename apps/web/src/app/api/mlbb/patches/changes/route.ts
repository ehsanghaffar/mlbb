import { patchesApi } from "@mlbb/api-client";
import { patchChangeListInputSchema } from "@mlbb/api-client/contracts";
import {
  executeRoute,
  parseRouteInput,
  queryBoolean,
  queryValue,
} from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(patchChangeListInputSchema, {
      patchReleaseId: queryValue(searchParams, "patchReleaseId"),
      subjectType: queryValue(searchParams, "subjectType"),
      subjectIdentifier: queryValue(searchParams, "subjectIdentifier"),
      includeRelease: queryBoolean(searchParams, "includeRelease"),
      sort: queryValue(searchParams, "sort"),
      cursor: queryValue(searchParams, "cursor"),
      limit: queryValue(searchParams, "limit"),
    });

    return input.includeRelease
      ? patchesApi.listChanges({ ...input, includeRelease: true })
      : patchesApi.listChanges({ ...input, includeRelease: false });
  });
}
