import { itemsApi } from "@mlbb/api-client";
import { itemListInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryValue } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(itemListInputSchema, {
      search: queryValue(searchParams, "search"),
      category: queryValue(searchParams, "category"),
      sort: queryValue(searchParams, "sort"),
      cursor: queryValue(searchParams, "cursor"),
      limit: queryValue(searchParams, "limit"),
    });

    return itemsApi.list(input);
  });
}
