import { NextRequest, NextResponse } from "next/server";
import { fetchHeroesBatch } from "@/lib/actions/mlbb-io.actions";

/**
 * GET /api/mlbb/heroes-batch
 *
 * Batch fetch multiple heroes with caching
 *
 * Query parameters:
 * - ids: comma-separated hero names (e.g., "miya,ling,yin")
 * - refresh: if "true", force refresh the cache
 *
 * Example:
 * GET /api/mlbb/heroes-batch?ids=miya,ling,yin
 * GET /api/mlbb/heroes-batch?ids=miya,ling&refresh=true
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

    // Parse hero IDs from query parameter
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

    // Fetch heroes in batch
    const results = await fetchHeroesBatch(heroes);

    // Separate successful and failed results
    const successful = results.filter((r) => r.data);
    const failed = results.filter((r) => r.error);

    return NextResponse.json({
      success: true,
      data: {
        heroes: successful.map((r) => r.data),
        count: successful.length,
        failed: failed.length > 0 ? failed : undefined,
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
