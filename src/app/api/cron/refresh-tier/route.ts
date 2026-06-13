import { NextRequest, NextResponse } from "next/server";
import {
  refreshMLBBHeroTierData,
  getLastRefreshTime,
  setRefreshTime,
} from "@/lib/actions/mlbb-io.actions";
import { CACHE_REFRESH_INTERVAL } from "@/lib/config";
import { logCacheRefresh, logCacheError } from "@/lib/utils";

/**
 * Vercel Cron Job: Refresh hero tier list
 * Refreshes tier list cache: all heroes with their tiers, roles, lanes
 *
 * Can also be called manually: GET /api/cron/refresh-tier
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const isVercelCron = authHeader?.startsWith("Bearer ") || process.env.NODE_ENV !== "production";

  if (process.env.NODE_ENV === "production" && !isVercelCron) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const lastRefresh = await getLastRefreshTime("mlbb:hero-tiers");
    const shouldRefresh = !lastRefresh || Date.now() - lastRefresh > CACHE_REFRESH_INTERVAL * 1000;

    if (!shouldRefresh) {
      return NextResponse.json({
        success: true,
        message: "Tier list is still fresh, skipping refresh",
        lastRefresh: new Date(lastRefresh || 0).toISOString(),
      });
    }

    await refreshMLBBHeroTierData();
    await setRefreshTime("mlbb:hero-tiers");
    logCacheRefresh("mlbb:hero-tiers", "cron-scheduler", { endpoint: "refresh-tier" });

    return NextResponse.json({
      success: true,
      message: "Tier list refreshed successfully",
      refreshed: "mlbb:hero-tiers",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    logCacheError("mlbb:hero-tiers", errorMsg, { operation: "cron-refresh-tier" });

    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}
