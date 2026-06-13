import { NextRequest, NextResponse } from "next/server";
import {
  refreshMLBBHomeData,
  getLastRefreshTime,
  setRefreshTime,
} from "@/lib/actions/mlbb-io.actions";
import { CACHE_REFRESH_INTERVAL } from "@/lib/config";
import { logCacheRefresh, logCacheError } from "@/lib/utils";

/**
 * Vercel Cron Job: Refresh home data
 * Refreshes home page cache: top heroes by pick/win rate
 *
 * Can also be called manually: GET /api/cron/refresh-home
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const isVercelCron = authHeader?.startsWith("Bearer ") || process.env.NODE_ENV !== "production";

  if (process.env.NODE_ENV === "production" && !isVercelCron) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const lastRefresh = await getLastRefreshTime("mlbb:home");
    const shouldRefresh = !lastRefresh || Date.now() - lastRefresh > CACHE_REFRESH_INTERVAL * 1000;

    if (!shouldRefresh) {
      return NextResponse.json({
        success: true,
        message: "Home data is still fresh, skipping refresh",
        lastRefresh: new Date(lastRefresh || 0).toISOString(),
      });
    }

    await refreshMLBBHomeData();
    await setRefreshTime("mlbb:home");
    logCacheRefresh("mlbb:home", "cron-scheduler", { endpoint: "refresh-home" });

    return NextResponse.json({
      success: true,
      message: "Home data refreshed successfully",
      refreshed: "mlbb:home",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    logCacheError("mlbb:home", errorMsg, { operation: "cron-refresh-home" });

    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}
