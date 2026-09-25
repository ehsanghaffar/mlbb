import { executeRoute, getTierRouteData } from "@/lib/api";

export async function GET() {
  return executeRoute(() => getTierRouteData(), {
    message: "Fetched from own API",
  });
}
