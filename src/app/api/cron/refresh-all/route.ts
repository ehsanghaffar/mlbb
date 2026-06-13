import { NextRequest, NextResponse } from "next/server";
import {
  refreshMLBBHomeData,
  refreshMLBBHeroTierData,
  refreshHeroesBatch,
  getLastRefreshTime,
  setRefreshTime,
} from "@/lib/actions/mlbb-io.actions";
import { CACHE_REFRESH_INTERVAL } from "@/lib/config";
import { logCacheRefresh, logCacheError } from "@/lib/utils";

/**
 * Vercel Cron Job: Refresh all cached data
 * Orchestrator endpoint that refreshes all data types and tracks refresh timestamps
 *
 * Scheduled via vercel.json: "0 0 1 * *" (first day of month, every 30 days)
 *
 * This endpoint:
 * 1. Checks which data is older than CACHE_REFRESH_INTERVAL
 * 2. Refreshes data from the main Parse.bot API
 * 3. Updates refresh timestamps in Redis
 * 4. Returns summary of what was refreshed
 */
export async function GET(request: NextRequest) {
  // Verify request is from Vercel Cron (or localhost for testing)
  const authHeader = request.headers.get("authorization");
  const isVercelCron = authHeader?.startsWith("Bearer ") || process.env.NODE_ENV !== "production";

  if (process.env.NODE_ENV === "production" && !isVercelCron) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const refreshed: string[] = [];
  const errors: Array<{ key: string; error: string }> = [];

  try {
    // Refresh home data (latest heroes, stats, etc.)
    try {
      const lastRefresh = await getLastRefreshTime("mlbb:home");
      const shouldRefresh = !lastRefresh || Date.now() - lastRefresh > CACHE_REFRESH_INTERVAL * 1000;

      if (shouldRefresh) {
        await refreshMLBBHomeData();
        await setRefreshTime("mlbb:home");
        refreshed.push("home");
        logCacheRefresh("mlbb:home", "cron-scheduler");
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      errors.push({ key: "mlbb:home", error: errorMsg });
      logCacheError("mlbb:home", errorMsg, { operation: "cron-refresh" });
    }

    // Refresh hero tier list
    try {
      const lastRefresh = await getLastRefreshTime("mlbb:hero-tiers");
      const shouldRefresh = !lastRefresh || Date.now() - lastRefresh > CACHE_REFRESH_INTERVAL * 1000;

      if (shouldRefresh) {
        await refreshMLBBHeroTierData();
        await setRefreshTime("mlbb:hero-tiers");
        refreshed.push("tier-list");
        logCacheRefresh("mlbb:hero-tiers", "cron-scheduler");
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      errors.push({ key: "mlbb:hero-tiers", error: errorMsg });
      logCacheError("mlbb:hero-tiers", errorMsg, { operation: "cron-refresh" });
    }

    // Optional: Pre-fetch popular heroes (top 20 from tier list)
    // Uncomment if you want automatic cache warming
    /*
    try {
      const popularHeroes = ["Miya", "Ling", "Yin", "Fanny", "Lesley"];
      await refreshHeroesBatch(popularHeroes);
      logCacheRefresh("mlbb:heroes-batch", "cron-scheduler", { count: popularHeroes.length });
    } catch (error) {
      logCacheError("mlbb:heroes-batch", error instanceof Error ? error.message : String(error));
    }
    */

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
