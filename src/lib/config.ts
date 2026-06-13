/**
 * Cache Configuration
 *
 * Centralized cache configuration with environment variable overrides.
 * All values support environment variable configuration for flexibility across environments.
 */

/**
 * Determines if caching is enabled globally
 * @default true
 */
export const CACHE_ENABLED = process.env.CACHE_ENABLED !== "false"

/**
 * Default cache refresh interval in seconds
 * @default 2592000 (30 days)
 */
export const CACHE_REFRESH_INTERVAL = parseInt(
  process.env.CACHE_REFRESH_INTERVAL || "2592000",
  10
)

/**
 * Optional cron expression for cache refresh scheduling
 * If provided, overrides CACHE_REFRESH_INTERVAL
 * Example: "0 0 1 * *" (first day of month)
 * @default undefined
 */
export const CACHE_REFRESH_CRON = process.env.CACHE_REFRESH_CRON

/**
 * Scheduler type for cache refresh operations
 * - "vercel": Use Vercel Cron Jobs (production)
 * - "node-cron": Use node-cron library (local development, any Node.js environment)
 * - "auto": Automatically detect environment (Vercel on Vercel, node-cron locally)
 * @default "auto"
 */
export const SCHEDULER_TYPE = (process.env.SCHEDULER_TYPE || "auto") as
  | "vercel"
  | "node-cron"
  | "auto"

/**
 * Determines if scheduler should detect and use auto mode
 */
export const SHOULD_USE_VERCEL_CRON = (() => {
  if (SCHEDULER_TYPE === "vercel") return true
  if (SCHEDULER_TYPE === "node-cron") return false
  // Auto-detect: use Vercel Cron if running on Vercel
  return process.env.VERCEL === "1"
})()

/**
 * Enables logging of cache events (hits, misses, refreshes, errors)
 * @default true
 */
export const LOG_CACHE_EVENTS = process.env.LOG_CACHE_EVENTS !== "false"

/**
 * Cache key prefixes for different data types
 * Used to organize cache keys in Redis for easier management and debugging
 */
export const CACHE_KEYS = {
  HEROES: "mlbb:heroes",
  HERO_DETAIL: "mlbb:hero:",
  TIER_LIST: "mlbb:tier-list",
  HOME_DATA: "mlbb:home",
  TRANSLATE: "mlbb:translate:",
} as const

/**
 * Cache refresh timestamp key suffix
 * Appended to cache keys to track when data was last refreshed
 * Example: "mlbb:heroes:refresh-timestamp"
 */
export const REFRESH_TIMESTAMP_SUFFIX = ":refresh-timestamp"

/**
 * Vercel Cron schedule for cache refresh operations
 * Format: minute hour day month day-of-week (cron expression)
 * "0 0 1 * *" = First day of each month at midnight
 * This corresponds to monthly refresh (30+ days interval)
 * @default "0 0 1 * *"
 */
export const VERCEL_CRON_SCHEDULE = CACHE_REFRESH_CRON || "0 0 1 * *"

/**
 * Node-cron schedule pattern (if using node-cron)
 * Supports both cron expressions and simpler patterns
 * "0 0 1 * *" = First day of month at midnight
 * @default "0 0 1 * *"
 */
export const NODE_CRON_SCHEDULE = CACHE_REFRESH_CRON || "0 0 1 * *"

/**
 * Configuration summary for debugging
 * Log this in development to verify configuration is correct
 */
export const CONFIG_SUMMARY = {
  cacheEnabled: CACHE_ENABLED,
  refreshInterval: `${CACHE_REFRESH_INTERVAL}s (${Math.floor(CACHE_REFRESH_INTERVAL / 86400)} days)`,
  schedulerType: SCHEDULER_TYPE,
  usingVercelCron: SHOULD_USE_VERCEL_CRON,
  usingNodeCron: !SHOULD_USE_VERCEL_CRON && SCHEDULER_TYPE !== "vercel",
  logCacheEvents: LOG_CACHE_EVENTS,
  schedule: CACHE_REFRESH_CRON || "Default (monthly)",
} as const

/**
 * Validates cache configuration at runtime
 * Logs warnings if configuration appears incorrect
 */
export function validateCacheConfig(): void {
  if (!CACHE_ENABLED) {
    console.warn("[CACHE] Cache is disabled globally (CACHE_ENABLED=false)")
  }

  if (CACHE_REFRESH_INTERVAL < 3600) {
    console.warn(
      `[CACHE] Refresh interval is very short (${CACHE_REFRESH_INTERVAL}s). Consider increasing to avoid excessive API calls.`
    )
  }

  if (CACHE_REFRESH_INTERVAL > 7776000) {
    console.warn(
      `[CACHE] Refresh interval is very long (${CACHE_REFRESH_INTERVAL}s, ${Math.floor(CACHE_REFRESH_INTERVAL / 86400)} days). Data may become stale.`
    )
  }

  if (!LOG_CACHE_EVENTS) {
    console.warn("[CACHE] Cache event logging is disabled (LOG_CACHE_EVENTS=false)")
  }
}
