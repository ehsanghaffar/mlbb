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

  return executeRoute(() => getTierRouteData(), {
    message: "Tier data read completed",
  });
}
