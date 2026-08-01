import { NextRequest, NextResponse } from "next/server";
import {
  refreshMLBBHomeData,
  refreshMLBBHeroTierData,
} from "@mlbb/db/actions/mlbb-io";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const isVercelCron = authHeader?.startsWith("Bearer ") || process.env.NODE_ENV !== "production";

  if (process.env.NODE_ENV === "production" && !isVercelCron) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const refreshed: string[] = [];
  const errors: Array<{ key: string; error: string }> = [];

  try {
    try {
      await refreshMLBBHomeData();
      refreshed.push("home");
    } catch (error) {
      errors.push({ key: "mlbb:home", error: error instanceof Error ? error.message : String(error) });
    }

    try {
      await refreshMLBBHeroTierData();
      refreshed.push("tier-list");
    } catch (error) {
      errors.push({ key: "mlbb:hero-tiers", error: error instanceof Error ? error.message : String(error) });
    }

    return NextResponse.json({
      success: true,
      message: "Cache refresh completed",
      refreshed,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[CRON] /api/cron/refresh-all error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}