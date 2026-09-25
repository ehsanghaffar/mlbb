import { homeApi } from "@mlbb/api-client";
import {
  executeRoute,
  getTierRouteData,
  isCronRequestAuthorized,
  routeProblem,
} from "@/lib/api";

export async function GET(request: Request) {
  if (!isCronRequestAuthorized(request)) {
    return routeProblem("UNAUTHORIZED");
  }

  return executeRoute(async () => {
    const [homeResult, tierResult] = await Promise.allSettled([
      homeApi.getSummary(),
      getTierRouteData(),
    ]);
    const completed: string[] = [];
    const errors: Array<{ key: string; error: string }> = [];

    if (homeResult.status === "fulfilled") completed.push("home");
    else errors.push({ key: "mlbb:home", error: "Home data read failed" });

    if (tierResult.status === "fulfilled") completed.push("tier-list");
    else errors.push({ key: "mlbb:hero-tiers", error: "Tier data read failed" });

    return {
      completed,
      ...(errors.length > 0 ? { errors } : {}),
    };
  }, {
    message: "Scheduled reads completed",
  });
}
