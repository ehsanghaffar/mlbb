# Redis-First Caching with Scheduled Data Refresh

**Last Updated:** June 2026

This document describes the Redis-first caching strategy used in MLBB Hub to optimize API performance, minimize Parse.bot API calls, and provide resilient service during API downtime.

## Table of Contents

1. [Overview](#overview)
2. [Cache Lifecycle](#cache-lifecycle)
3. [Refresh Strategy](#refresh-strategy)
4. [Configuration](#configuration)
5. [API Endpoints](#api-endpoints)
6. [Error Handling](#error-handling)
7. [Operational Runbook](#operational-runbook)
8. [Troubleshooting](#troubleshooting)
9. [Monitoring](#monitoring)

---

## Overview

### What It Does

MLBB Hub uses a **cache-first strategy with stale fallback**:

- **On request**: Check Redis first, return immediately if data exists
- **On cache miss**: Fetch from Parse.bot API and store in Redis
- **On API failure**: Serve stale (old) cached data instead of failing
- **On schedule**: Automatically refresh cache every 30 days to keep data fresh

### Why This Matters

1. **Performance**: Reduced latency—responses come from Redis (microseconds) instead of Parse.bot API (seconds)
2. **Cost**: Fewer API calls = lower infrastructure costs
3. **Reliability**: Service stays up even if Parse.bot is temporarily down
4. **User Experience**: Consistent, fast data delivery without surprise delays

---

## Cache Lifecycle

### Data Flow Diagram

```
User Request
    ↓
Is data in Redis?
    ├─ YES → Return cached data immediately (CACHE HIT)
    └─ NO  → Fetch from Parse.bot API
            ├─ Success → Store in Redis + return data
            └─ Fail    → Check for stale data in Redis
                        ├─ Found → Return stale data (FALLBACK)
                        └─ Not found → Return error to user
```

### Timeline Example

For hero tier list (`mlbb:hero-tiers`):

```
Day 0 @ 00:00 UTC
└─ Scheduled refresh: Fetch tier list from Parse.bot
   └─ Store in Redis (TTL: 6 hours, Refresh timestamp: Day 0)
   └─ Log: [CACHE] REFRESH: mlbb:hero-tiers

Day 0–30: User requests
└─ Cache hit: Return from Redis (age: 0–30 days)
└─ Log: [CACHE] HIT: mlbb:hero-tiers

Day 30 @ 00:00 UTC
└─ Scheduled refresh: 30 days have passed, refresh again
   └─ Fetch tier list from Parse.bot
   └─ Store in Redis (new TTL: 6 hours, Refresh timestamp: Day 30)
   └─ Log: [CACHE] REFRESH: mlbb:hero-tiers
```

### Cache Keys

| Data Type | Cache Key | TTL | Refresh Interval |
|-----------|-----------|-----|------------------|
| Home (top heroes) | `mlbb:home` | 6 hours | 30 days |
| Hero tier list | `mlbb:hero-tiers` | 6 hours | 30 days |
| Hero detail | `mlbb:hero:{heroName}` | 12 hours | 30 days |
| Translations | `mlbb:translate:{lang}` | 7 days | 30 days |

---

## Refresh Strategy

### Automatic Refresh (Production)

**Vercel Cron Jobs** (Production environment only):

- **Schedule**: First day of month, midnight UTC (`0 0 1 * *`)
- **Frequency**: ~30 days between refreshes
- **Endpoint**: `GET /api/cron/refresh-all`
- **Behavior**:
  1. Checks each data type's refresh timestamp
  2. If older than `CACHE_REFRESH_INTERVAL`, fetches fresh data
  3. Updates Redis and refresh timestamps
  4. Returns status (what was refreshed, any errors)

**Configuration**: Defined in `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/refresh-all",
      "schedule": "0 0 1 * *"
    }
  ]
}
```

### Local Development Refresh

**Node-cron** (Development environment):

- **Enabled**: When `SCHEDULER_TYPE=node-cron` or running locally
- **Schedule**: Same as Vercel (`0 0 1 * *`) or custom via `CACHE_REFRESH_CRON`
- **Initialization**: Starts automatically when app starts (see `src/lib/scheduler.ts`)
- **Behavior**: Identical to Vercel Cron, runs as background task

### Manual Refresh

Trigger cache refresh manually via HTTP request:

```bash
# Refresh all data
curl https://your-app/api/cron/refresh-all

# Refresh specific data type
curl https://your-app/api/cron/refresh-home
curl https://your-app/api/cron/refresh-tier
```

---

## Configuration

### Environment Variables

Add these to `.env.local` (development) or Vercel Settings (production):

| Variable | Default | Description |
|----------|---------|-------------|
| `CACHE_ENABLED` | `true` | Enable/disable caching globally |
| `CACHE_REFRESH_INTERVAL` | `2592000` (30 days) | Seconds between automatic refreshes |
| `CACHE_REFRESH_CRON` | (empty) | Override schedule with cron expression |
| `SCHEDULER_TYPE` | `auto` | `vercel`, `node-cron`, or `auto` (detects environment) |
| `LOG_CACHE_EVENTS` | `true` | Enable logging of cache operations |
| `REDIS_URL` | (required) | Redis connection string |

### Configuration Examples

**Development (local, with node-cron):**

```env
CACHE_ENABLED=true
CACHE_REFRESH_INTERVAL=3600
SCHEDULER_TYPE=node-cron
LOG_CACHE_EVENTS=true
```

**Production (Vercel, with Cron Jobs):**

```env
CACHE_ENABLED=true
CACHE_REFRESH_INTERVAL=2592000
SCHEDULER_TYPE=vercel
LOG_CACHE_EVENTS=true
```

**Custom refresh schedule (hourly):**

```env
CACHE_REFRESH_CRON="0 * * * *"  # Every hour
```

---

## API Endpoints

### Manual Refresh Endpoints

#### `GET /api/cron/refresh-all`

Refresh all cached data types.

**Response:**

```json
{
  "success": true,
  "message": "Cache refresh completed",
  "refreshed": ["home", "tier-list"],
  "errors": null,
  "timestamp": "2026-06-13T00:00:00.000Z"
}
```

#### `GET /api/cron/refresh-home`

Refresh home page data (top heroes by pick/win rate).

#### `GET /api/cron/refresh-tier`

Refresh hero tier list.

### Batch Fetching Endpoint

#### `GET /api/mlbb/heroes-batch?ids={heroNames}`

Fetch multiple heroes at once (useful for cache warming).

**Query Parameters:**

- `ids` (required): Comma-separated hero names (e.g., `miya,ling,yin`)
- Max 50 heroes per request

**Example:**

```bash
curl "https://your-app/api/mlbb/heroes-batch?ids=miya,ling,yin"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "heroes": [
      { "id": 1, "hero_name": "Miya", ... },
      { "id": 2, "hero_name": "Ling", ... }
    ],
    "count": 2,
    "failed": [
      { "hero": "unknown", "error": "Hero not found" }
    ]
  }
}
```

---

## Error Handling

### Scenario 1: Redis Unavailable

**Behavior**: Falls back to direct API requests (no caching).

**Log**: `[CACHE] ERROR: Cache read failed`

**Action**: Check Redis connection. If Redis is down, the app continues to work but caching is disabled until Redis recovers.

### Scenario 2: API Fails During Refresh

**Behavior**: Serves stale cached data (if available). Cache is not overwritten with error.

**Log**: `[CACHE] STALE-FALLBACK: mlbb:hero-tiers, age=25 days`

**Action**: No action needed—users see outdated data. When API recovers, next refresh will fetch fresh data.

### Scenario 3: First Request (No Cache, No API)

**Behavior**: Returns error to user.

**Log**: `[CACHE] ERROR: No stale data available, request failed`

**Action**: Check Parse.bot API health. If API is completely down, users cannot access that data until it recovers.

### Scenario 4: Cache Corruption

**Behavior**: Cache read fails, falls back to API.

**Log**: `[CACHE] ERROR: Cache read failed (operation=read)`

**Action**: Monitoring system should alert on this. Manual cache clear may be needed (see operational runbook).

---

## Operational Runbook

### Monitoring Cache Health

**Check current refresh timestamps:**

```bash
# Using Redis CLI
redis-cli
> GET "mlbb:home:refresh-timestamp"
> GET "mlbb:hero-tiers:refresh-timestamp"
```

**View logs for cache operations:**

```bash
# Development
tail -f <app-logs> | grep "\[CACHE\]"

# Vercel
vercel logs --tail
```

### Clear Cache Manually

**Clear specific cache key:**

```javascript
// In a Node.js script or Next.js API route
import { clearRedisCache } from "@/lib/actions/mlbb-io.actions";

await clearRedisCache("mlbb:hero-tiers");
```

**Clear all cache:**

```bash
redis-cli FLUSHDB  # WARNING: Clears entire Redis database!
```

### Force Immediate Refresh

**Manually trigger refresh without waiting for schedule:**

```bash
curl https://your-app/api/cron/refresh-all
```

### Disable Caching (Emergency)

**Set environment variable:**

```env
CACHE_ENABLED=false
```

**Effect**: All requests fetch directly from Parse.bot API. Useful if cache is corrupted and you need to bypass it quickly.

### Enable Debug Logging

**Set environment variable:**

```env
LOG_CACHE_EVENTS=true
```

**Effect**: All cache operations logged to console/logs with timestamps and metadata.

---

## Troubleshooting

### Problem: Data is Stale (>30 Days Old)

**Symptoms**: Cache age shown as 30+ days in logs.

**Causes**:
1. Scheduled refresh failed (check API logs)
2. Redis TTL expired and stale data deleted
3. Manual cache clear without refresh

**Solution**:
1. Check Parse.bot API health
2. Manually trigger `/api/cron/refresh-all`
3. Verify `CACHE_REFRESH_INTERVAL` is set correctly

### Problem: Cache Hits Dropping

**Symptoms**: Increasing cache misses, more API calls.

**Causes**:
1. `CACHE_ENABLED=false` in environment
2. Redis connection issues
3. Cache keys being cleared too frequently

**Solution**:
1. Verify `CACHE_ENABLED=true`
2. Check Redis connection health
3. Review recent deployments/changes to cache clearing logic

### Problem: High API Latency Despite Cache

**Symptoms**: Slow responses, logs show cache misses.

**Causes**:
1. Large amount of cache misses (new app or cleared cache)
2. Parse.bot API is slow
3. Network latency

**Solution**:
1. Wait for cache to warm up (first request takes time)
2. Use batch endpoint to pre-warm cache for popular heroes
3. Check Parse.bot API status page

### Problem: Scheduler Not Running

**Symptoms**: Cache refresh timestamps not updating.

**Causes** (Development):
1. `SCHEDULER_TYPE=vercel` (disables node-cron)
2. Scheduler failed to initialize
3. `pnpm dev` hasn't been restarted

**Solution**:
1. Set `SCHEDULER_TYPE=node-cron` for local dev
2. Check console for scheduler initialization logs
3. Restart dev server: `pnpm dev`

**Causes** (Production):
1. Vercel Cron Job not configured in `vercel.json`
2. Deployment didn't include `vercel.json`
3. Endpoint is private/requires authentication

**Solution**:
1. Verify `vercel.json` exists in repo root
2. Redeploy to Vercel
3. Check Vercel dashboard for Cron Job logs

### Problem: "Unauthorized" Error on Cron Endpoint

**Symptoms**: Manual `/api/cron/refresh-all` returns 401.

**Causes**:
1. Production environment requires Bearer token
2. Token expired or invalid
3. Endpoint authentication too strict

**Solution**:
1. Use Vercel dashboard to trigger cron (no token needed)
2. Add Bearer token if manually calling: `Authorization: Bearer {token}`
3. In production, only Vercel can call without token

---

## Monitoring

### Key Metrics to Track

1. **Cache Hit Rate**: % of requests served from cache (should be >95% after warmup)
2. **Cache Age**: Time since last refresh (should be <30 days)
3. **API Call Frequency**: Calls to Parse.bot API (should be minimal)
4. **Refresh Success Rate**: % of scheduled refreshes that succeed (should be >99%)
5. **Fallback Usage**: Times stale data was served (should be rare)

### Recommended Alerts

| Metric | Threshold | Action |
|--------|-----------|--------|
| Cache hit rate | <80% | Investigate if cache is warming properly |
| Cache age | >35 days | Manual refresh may be needed |
| Refresh failures | >1 per day | Check API health |
| Redis unavailable | Any | Critical: Cache layer down |
| API latency (P99) | >5s | Investigate Parse.bot or network |

### Example Monitoring Query (Prometheus)

```promql
# Cache hit rate
rate(cache_hits_total[5m]) / rate(cache_requests_total[5m])

# Average cache age
avg(cache_age_seconds)

# Refresh success rate
rate(refresh_successes_total[1h]) / rate(refresh_attempts_total[1h])
```

---

## Additional Resources

- **Source Code**: [src/lib/actions/mlbb-io.actions.ts](../src/lib/actions/mlbb-io.actions.ts)
- **Scheduler**: [src/lib/scheduler.ts](../src/lib/scheduler.ts)
- **Configuration**: [src/lib/config.ts](../src/lib/config.ts)
- **Logging Utilities**: [src/lib/utils.ts](../src/lib/utils.ts)
- **Cron Endpoints**: [src/app/api/cron/](../src/app/api/cron/)

---

## FAQ

**Q: How long does cache warming take?**
A: First request takes ~2–5 seconds (API call + store). Subsequent requests return in <10ms from Redis.

**Q: What if Parse.bot API is down for >30 days?**
A: Users will see outdated data (old cache). If cache expires (Redis TTL), users see error. This is intentional—stale data is better than no data, but users should know it's old.

**Q: Can I change the refresh schedule?**
A: Yes, via `CACHE_REFRESH_CRON` env var. Use standard cron syntax (e.g., `"0 */6 * * *"` for every 6 hours).

**Q: Is there a way to disable stale fallback?**
A: Yes, but not recommended. Would require code change to pass `allowStale: false` to `fetchWithRedisCache()`.

**Q: What happens if Redis runs out of memory?**
A: Redis will evict old keys (or error if configured to fail). Caching will degrade but the app continues working with direct API calls.
