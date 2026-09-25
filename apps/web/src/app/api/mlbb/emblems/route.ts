import { emblemsApi } from "@mlbb/api-client";
import { emblemListInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryValue } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(emblemListInputSchema, {
      search: queryValue(searchParams, "search"),
      sort: queryValue(searchParams, "sort"),
      cursor: queryValue(searchParams, "cursor"),
      limit: queryValue(searchParams, "limit"),
    });

    return emblemsApi.list(input);
  });
}
