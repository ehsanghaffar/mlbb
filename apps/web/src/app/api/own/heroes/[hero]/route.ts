import { ApiNotFoundError, heroesApi } from "@mlbb/api-client";
import { heroDetailInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput } from "@/lib/api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ hero: string }> },
) {
  return executeRoute(
    async () => {
      const { hero } = await params;
      const input = parseRouteInput(heroDetailInputSchema, { hero });
      const result = await heroesApi.getByName(input);

      if (!result) {
        throw new ApiNotFoundError();
      }

      return result;
    },
    { message: "Fetched from own API" },
  );
}
