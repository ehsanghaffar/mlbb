import cron from "node-cron";
import {
  refreshMLBBHomeData,
  refreshMLBBHeroTierData,
} from "@mlbb/db/actions/mlbb-io";

interface ScheduledTask {
  name: string;
  task: cron.ScheduledTask;
}

class CacheScheduler {
  private tasks: ScheduledTask[] = [];
  private isRunning = false;

  start(): void {
    if (this.isRunning) {
      console.log("[SCHEDULER] Scheduler already running");
      return;
    }

    console.log(`[SCHEDULER] Starting cache refresh scheduler with node-cron`);

    const homeTask = cron.schedule("0 0 1 * *", async () => {
      await this.refreshHomeData();
    });
    this.tasks.push({ name: "refresh-home", task: homeTask });

    const tierTask = cron.schedule("0 0 1 * *", async () => {
      await this.refreshTierData();
    });
    this.tasks.push({ name: "refresh-tier", task: tierTask });

    this.isRunning = true;
    console.log("[SCHEDULER] Scheduler started successfully");
  }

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

  private async refreshHomeData(): Promise<void> {
    try {
      await refreshMLBBHomeData();
      console.log("[SCHEDULER] ✓ Home data refreshed successfully");
    } catch (error) {
      console.error("[SCHEDULER] ✗ Failed to refresh home data:", error);
    }
  }

  private async refreshTierData(): Promise<void> {
    try {
      await refreshMLBBHeroTierData();
      console.log("[SCHEDULER] ✓ Tier list refreshed successfully");
    } catch (error) {
      console.error("[SCHEDULER] ✗ Failed to refresh tier list:", error);
    }
  }
}

let schedulerInstance: CacheScheduler | null = null;

export function getScheduler(): CacheScheduler {
  if (!schedulerInstance) {
    schedulerInstance = new CacheScheduler();
  }
  return schedulerInstance;
}

export function initializeScheduler(): void {
  const scheduler = getScheduler();
  scheduler.start();

  process.on("SIGTERM", () => {
    console.log("[SCHEDULER] SIGTERM received, shutting down scheduler");
    scheduler.stop();
  });

  process.on("SIGINT", () => {
    console.log("[SCHEDULER] SIGINT received, shutting down scheduler");
    scheduler.stop();
  });
}