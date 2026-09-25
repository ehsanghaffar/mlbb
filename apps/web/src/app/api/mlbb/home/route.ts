import { homeApi } from "@mlbb/api-client";
import { homeSummaryInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryNumber } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(
    async () => {
      const { searchParams } = new URL(request.url);
      const input = parseRouteInput(homeSummaryInputSchema, {
        rankId: queryNumber(searchParams, "rankId"),
        timeframeId: queryNumber(searchParams, "timeframeId"),
      });

      return homeApi.getSummary(input);
    },
    { message: "Fetched from own API" },
  );
}
