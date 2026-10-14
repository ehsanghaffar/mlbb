import { beforeEach, describe, expect, it } from "@jest/globals";
import {
  checkRateLimit,
  resetRateLimitState,
  trackedKeyCount,
} from "@/lib/ai/rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimitState();
  });

  it("allows requests under the limit and then blocks", () => {
    const key = "ip:1.1.1.1";
    const now = 1_000_000;

    expect(checkRateLimit(key, 2, now).allowed).toBe(true);
    expect(checkRateLimit(key, 2, now + 100).allowed).toBe(true);

    const blocked = checkRateLimit(key, 2, now + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets after the sliding window", () => {
    const key = "ip:2.2.2.2";
    const now = 2_000_000;

    expect(checkRateLimit(key, 1, now).allowed).toBe(true);
    expect(checkRateLimit(key, 1, now + 1).allowed).toBe(false);
    expect(checkRateLimit(key, 1, now + 60_000).allowed).toBe(true);
  });

  it("bounds tracked keys so rotated identities cannot grow the heap", () => {
    const now = 3_000_000;
    // Far more unique keys (e.g. rotated x-forwarded-for) than the cap allows.
    for (let i = 0; i < 12_000; i += 1) {
      checkRateLimit(`ip:10.0.${Math.floor(i / 256)}.${i % 256}`, 10, now + i);
    }

    expect(trackedKeyCount()).toBeLessThanOrEqual(10_000);
  });
});
