/**
 * Cache Scheduler using node-cron
 *
 * Provides background cache refresh scheduling for local development
 * and environments where Vercel Cron is not available.
 *
 * Features:
 * - Automatic startup on demand
 * - Graceful shutdown on process exit
 * - Respects SCHEDULER_TYPE configuration
 * - Logs scheduled tasks for visibility
 */

import cron from "node-cron";
import {
  refreshMLBBHomeData,
  refreshMLBBHeroTierData,
  getLastRefreshTime,
  setRefreshTime,
} from "./actions/mlbb-io.actions";
import { CACHE_REFRESH_INTERVAL, NODE_CRON_SCHEDULE, SHOULD_USE_VERCEL_CRON } from "./config";
import { logCacheRefresh, logCacheError } from "./utils";

interface ScheduledTask {
  name: string;
  task: cron.ScheduledTask;
}

class CacheScheduler {
  private tasks: ScheduledTask[] = [];
  private isRunning = false;

  /**
   * Start the scheduler and register all cache refresh tasks
   */
  start(): void {
    if (this.isRunning) {
      console.log("[SCHEDULER] Scheduler already running");
      return;
    }

    if (SHOULD_USE_VERCEL_CRON) {
      console.log(
        "[SCHEDULER] Detected Vercel environment. Vercel Cron will handle scheduling. Skipping node-cron."
      );
      return;
    }

    console.log(`[SCHEDULER] Starting cache scheduler with node-cron`);
    console.log(`[SCHEDULER] Schedule: ${NODE_CRON_SCHEDULE}`);

    // Schedule home data refresh
    const homeTask = cron.schedule(NODE_CRON_SCHEDULE, async () => {
      await this.refreshHomeData();
    });
    this.tasks.push({ name: "refresh-home", task: homeTask });

    // Schedule tier list refresh
    const tierTask = cron.schedule(NODE_CRON_SCHEDULE, async () => {
      await this.refreshTierData();
    });
    this.tasks.push({ name: "refresh-tier", task: tierTask });

    this.isRunning = true;
    console.log("[SCHEDULER] Scheduler started successfully");

    // Optional: Run initial refresh on startup to pre-warm cache
    // Uncomment to enable cache warming on startup
    /*
    console.log("[SCHEDULER] Running initial cache warm-up");
    this.refreshHomeData().catch(console.error);
    this.refreshTierData().catch(console.error);
    */
  }

  /**
   * Stop the scheduler and clean up tasks
   */
  stop(): void {
    if (!this.isRunning) return;

    console.log("[SCHEDULER] Stopping cache scheduler");
    for (const { name, task } of this.tasks) {
      task.stop();
      console.log(`[SCHEDULER] Stopped task: ${name}`);
    }
    this.tasks = [];
    this.isRunning = false;
  }

  /**
   * Refresh home data (top heroes by pick/win rate)
   */
  private async refreshHomeData(): Promise<void> {
    try {
      const lastRefresh = await getLastRefreshTime("mlbb:home");
      const shouldRefresh = !lastRefresh || Date.now() - lastRefresh > CACHE_REFRESH_INTERVAL * 1000;

      if (!shouldRefresh) {
        console.log("[SCHEDULER] Home data is still fresh, skipping refresh");
        return;
      }

      await refreshMLBBHomeData();
      await setRefreshTime("mlbb:home");
      logCacheRefresh("mlbb:home", "node-cron-scheduler");
      console.log("[SCHEDULER] ✓ Home data refreshed successfully");
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      logCacheError("mlbb:home", errorMsg, { operation: "scheduler-refresh" });
      console.error("[SCHEDULER] ✗ Failed to refresh home data:", errorMsg);
    }
  }

  /**
   * Refresh hero tier list
   */
  private async refreshTierData(): Promise<void> {
    try {
      const lastRefresh = await getLastRefreshTime("mlbb:hero-tiers");
      const shouldRefresh = !lastRefresh || Date.now() - lastRefresh > CACHE_REFRESH_INTERVAL * 1000;

      if (!shouldRefresh) {
        console.log("[SCHEDULER] Tier list is still fresh, skipping refresh");
        return;
      }

      await refreshMLBBHeroTierData();
      await setRefreshTime("mlbb:hero-tiers");
      logCacheRefresh("mlbb:hero-tiers", "node-cron-scheduler");
      console.log("[SCHEDULER] ✓ Tier list refreshed successfully");
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      logCacheError("mlbb:hero-tiers", errorMsg, { operation: "scheduler-refresh" });
      console.error("[SCHEDULER] ✗ Failed to refresh tier list:", errorMsg);
    }
  }
}

// Singleton instance
let schedulerInstance: CacheScheduler | null = null;

/**
 * Get or create the scheduler instance
 */
export function getScheduler(): CacheScheduler {
  if (!schedulerInstance) {
    schedulerInstance = new CacheScheduler();
  }
  return schedulerInstance;
}

/**
 * Initialize the scheduler (call on app startup)
 */
export function initializeScheduler(): void {
  const scheduler = getScheduler();
  scheduler.start();

  // Gracefully shutdown scheduler on process termination
  process.on("SIGTERM", () => {
    console.log("[SCHEDULER] SIGTERM received, shutting down scheduler");
    scheduler.stop();
  });

  process.on("SIGINT", () => {
    console.log("[SCHEDULER] SIGINT received, shutting down scheduler");
    scheduler.stop();
  });
}
