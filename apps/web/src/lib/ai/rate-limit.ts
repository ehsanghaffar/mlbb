/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Suitable for single-instance / local development. In serverless or
 * multi-instance deployments each isolate keeps its own counters, so this is
 * not a globally enforced production limit.
 *
 * The tracked-key table is capped (`MAX_TRACKED_KEYS`): an attacker rotating
 * `x-forwarded-for` can otherwise mint unbounded entries and grow the heap for
 * the lifetime of the process. Once the cap is reached the least-recently
 * seen key is evicted, which degrades a flood into "oldest bucket resets"
 * rather than "process runs out of memory".
 */

interface WindowEntry {
  timestamps: number[];
  lastSeen: number;
}

const windows = new Map<string, WindowEntry>();

const WINDOW_MS = 60_000;
const MAX_TRACKED_KEYS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/** Evict least-recently-seen entries until the table fits within the cap. */
function evictOverflow(): void {
  if (windows.size <= MAX_TRACKED_KEYS) return;

  const byAge = [...windows.entries()].sort(
    (a, b) => a[1].lastSeen - b[1].lastSeen,
  );

  for (let i = 0; i < byAge.length - MAX_TRACKED_KEYS; i += 1) {
    windows.delete(byAge[i]![0]);
  }
}

export function checkRateLimit(
  key: string,
  limitPerMinute: number,
  now = Date.now(),
): RateLimitResult {
  const cutoff = now - WINDOW_MS;
  const entry = windows.get(key) ?? { timestamps: [], lastSeen: now };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);
  entry.lastSeen = now;

  if (entry.timestamps.length >= limitPerMinute) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000),
    );
    windows.set(key, entry);
    evictOverflow();
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  windows.set(key, entry);
  evictOverflow();

  return {
    allowed: true,
    remaining: Math.max(0, limitPerMinute - entry.timestamps.length),
    retryAfterSeconds: 0,
  };
}

/** Test helper — clears all tracked windows. */
export function resetRateLimitState(): void {
  windows.clear();
}

/** Test helper — current number of tracked keys. */
export function trackedKeyCount(): number {
  return windows.size;
}
