import { NextRequest, NextResponse } from "next/server";
import { fetchOwnHeroesBatch } from "@mlbb/db/actions/own-api";

/**
 * GET /api/mlbb/heroes-batch
 *
 * Batch fetch multiple heroes from the internal database.
 *
 * Query parameters:
 * - ids: comma-separated hero names (e.g., "miya,ling,yin")
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const heroIds = searchParams.get("ids");

    if (!heroIds) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameter: ids (comma-separated hero names)",
        },
        { status: 400 }
      );
    }

    const heroes = heroIds
      .split(",")
      .map((h) => h.trim())
      .filter((h) => h.length > 0);

    if (heroes.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No valid hero names provided",
        },
        { status: 400 }
      );
    }

    if (heroes.length > 50) {
      return NextResponse.json(
        {
          success: false,
          error: "Maximum 50 heroes can be fetched at once",
        },
        { status: 400 }
      );
    }

    const result = await fetchOwnHeroesBatch(heroes);
    const successful = (result.data.heroes ?? []).filter((hero): hero is NonNullable<typeof hero> => Boolean(hero));
    const failedCount = heroes.length - successful.length;

    return NextResponse.json({
      success: true,
      data: {
        heroes: successful,
        count: successful.length,
        failed: failedCount > 0 ? failedCount : undefined,
      },
    });
  } catch (error) {
    console.error("[API] /api/mlbb/heroes-batch error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
