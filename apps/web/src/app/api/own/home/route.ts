import { homeApi } from "@mlbb/api-client";
import { executeRoute } from "@/lib/api";

export async function GET() {
  return executeRoute(() => homeApi.getSummary(), {
    message: "Fetched from own API",
  });
}
