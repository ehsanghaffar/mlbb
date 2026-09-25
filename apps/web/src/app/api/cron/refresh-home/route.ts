import { homeApi } from "@mlbb/api-client";
import {
  executeRoute,
  isCronRequestAuthorized,
  routeProblem,
} from "@/lib/api";

export async function GET(request: Request) {
  if (!isCronRequestAuthorized(request)) {
    return routeProblem("UNAUTHORIZED");
  }

  return executeRoute(() => homeApi.getSummary(), {
    message: "Home data read completed",
  });
}
