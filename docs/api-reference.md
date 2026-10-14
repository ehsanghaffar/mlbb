# API Reference

Every HTTP endpoint the application exposes, what it does, and how to call it.

**Base URL in production:** `https://mlbbhub.ir`
**Local:** `http://localhost:3000`

All routes are implemented as Next.js App Router route handlers under
`apps/web/src/app/api/`.

---

## Conventions

### Response envelope

Every `/api/mlbb/*` and `/api/own/*` response has the same shape.

**Success**

```json
{
  "success": true,
  "data": { "…": "endpoint-specific" },
  "message": "Fetched from own API"
}
```

`message` is optional and only present when the handler supplies one.

**Failure**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "error": "Invalid request parameters",
  "issues": [{ "path": "roles.0", "message": "Invalid enum value" }]
}
```

`issues` appears only for validation errors.

### Error envelope

| HTTP status | `code` | Meaning |
|-------------|--------|---------|
| 400 | `VALIDATION_ERROR` | Query parameters failed Zod validation. See `issues`. |
| 401 | `UNAUTHORIZED` | Reserved for future authenticated routes. |
| 404 | `NOT_FOUND` | The requested record does not exist. |
| 409 | `CONFLICT` | The request conflicts with current data state. |
| 429 | `RATE_LIMITED` | Per-IP rate limit exceeded (`/api/ai-chat`). |
| 502 | `AI_UNAVAILABLE` | Upstream AI provider failed (`/api/ai-chat`). |
| 503 | `AI_NOT_CONFIGURED` | AI provider env vars missing (`/api/ai-chat`). |
| 504 | `AI_TIMEOUT` | Upstream AI provider timed out (`/api/ai-chat`). |
| 500 | `DATA_ACCESS_ERROR` | The database layer failed. Logged server-side. |
| 500 | `INTERNAL_ERROR` | Anything unrecognised. Logged server-side. |

Error messages are intentionally generic — raw database or upstream text is never
returned to the client.

### Authentication

**None of the read endpoints require authentication.** Google sign-in exists
(`/api/auth/*`) but no `/api/mlbb/*` or `/api/own/*` route checks a session.

> **`/api/own/*` is a naming convention, not an authorization boundary.**
> `/api/own/*` returns *composed, higher-level payloads* assembled from several services
> (tier list, home summary, batch heroes). `/api/mlbb/*` returns thin, resource-shaped
> responses. Treat both as public.

### Pagination

List endpoints use **opaque keyset cursors**.

| Parameter | Default | Max | Notes |
|-----------|---------|-----|-------|
| `limit` | 50 | 200 | Coerced from string; must be an integer 1–200 |
| `cursor` | — | — | Opaque string returned as `nextCursor` by the previous page |

```bash
# First page
curl "localhost:3000/api/mlbb/heroes?limit=2"
# → { "success": true, "data": { "items": [ …2 heroes… ], "nextCursor": "eyJpZCI6MTAwfQ" } }

# Next page — pass the cursor verbatim
curl "localhost:3000/api/mlbb/heroes?limit=2&cursor=eyJpZCI6MTAwfQ"
```

`nextCursor` is `null` on the last page. Cursors are base64url-encoded
`{"id": <number|string>}`; a cursor that does not decode to a valid position is
rejected with `VALIDATION_ERROR`.

Multi-value filters are **comma-separated**: `?roles=Assassin,Mage`.

---

## `/api/mlbb` — resource APIs

### List heroes

`GET /api/mlbb/heroes`

Paginated hero list with filtering and sorting.

| Parameter | Type | Default | Allowed |
|-----------|------|---------|---------|
| `search` | string (1–100) | — | Substring match on hero name |
| `roles` | comma list | — | `Assassin`, `Fighter`, `Mage`, `Marksman`, `Support`, `Tank` |
| `lanes` | comma list | — | `Exp Lane`, `Gold Lane`, `Jungle`, `Mid Lane`, `Roam` |
| `tiers` | comma list | — | `S`, `SS`, `A`, `B`, `C`, `D` |
| `sort` | enum | `score_desc` | `score_desc`, `score_asc`, `name_asc`, `name_desc` |
| `limit` | int | 50 | 1–200 |
| `cursor` | string | — | From `nextCursor` |

```bash
curl "localhost:3000/api/mlbb/heroes?roles=Assassin,Mage&tiers=S,SS&sort=score_desc&limit=3"
```

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "hero_id": 12,
        "hero_name": "Aamon",
        "img_src": "https://…/aamon.webp",
        "role": ["Mage", "Assassin"],
        "lane": ["Mid Lane", "Jungle"],
        "speciality": ["Burst", "Chase"],
        "tier": "S",
        "previous_tier": "SS",
        "score": 96.4
      }
    ],
    "nextCursor": "eyJpZCI6MTAwfQ"
  }
}
```

---

### Get one hero

`GET /api/mlbb/heroes/{hero}`

`{hero}` is the hero **name**, URL-encoded (e.g. `Aamon`). Returns the full profile:
statistics, skills, extra skills, ranks, matchup relations, discussion posts, related
heroes and guides (with builds).

Returns `404 NOT_FOUND` if the hero does not exist.

```bash
curl "localhost:3000/api/mlbb/heroes/Aamon"
```

---

### Hero matchups

`GET /api/mlbb/heroes/{hero}/matchups`

Matchup relations for one hero, split by direction.

| Parameter | Type | Default | Allowed |
|-----------|------|---------|---------|
| `relationType` | enum | **required** | `counters`, `weak_against`, `synergies` |
| `sort` | enum | `score_desc` | `score_desc`, `score_asc`, `name_asc`, `name_desc` |
| `limit` | int | 50 | 1–100 |
| `cursor` | string | — | From `nextCursor` |

```bash
curl "localhost:3000/api/mlbb/heroes/Aamon/matchups?relationType=counters&limit=5"
```

Omitting `relationType` returns `400 VALIDATION_ERROR`.

---

### Batch heroes

`GET /api/mlbb/heroes-batch`

Fetches several heroes at once. Note the query parameter is `ids` (comma-separated
hero **names**), matching the input schema's `names` field.

| Parameter | Type | Notes |
|-----------|------|-------|
| `ids` | comma list | 1–50 names. Required — an empty list is a validation error. |

```bash
curl "localhost:3000/api/mlbb/heroes-batch?ids=Aamon,Alucard,Miya"
```

```json
{
  "success": true,
  "data": {
    "heroes": [ /* HeroDetailDto[] */ ],
    "count": 3,
    "failed": 1
  }
}
```

`failed` (present only when > 0) counts names that could not be resolved.

---

### Counter-pick options

`GET /api/mlbb/counter-picks`

Heroes pre-loaded with their `counters` relations, for the counter-pick UI.

| Parameter | Type | Default | Allowed |
|-----------|------|---------|---------|
| `limit` | int | 200 | fixed at 200 (both default and max) |

```bash
curl "localhost:3000/api/mlbb/counter-picks"
```

---

### Tier list

`GET /api/mlbb/tier`

No parameters. Composes the full hero list (paginated internally at 200 per page and
concatenated) with the latest patch metadata.

```bash
curl "localhost:3000/api/mlbb/tier"
```

```json
{
  "success": true,
  "message": "Fetched from own API",
  "data": {
    "heroes": [ /* HeroSummaryDto[] — every hero */ ],
    "lastUpdated": "2026-10-01T08:00:00.000Z"
  }
}
```

> This endpoint walks every page server-side. Prefer the cached
> `getTierPageData()` loader inside Server Components.

---

### Home summary

`GET /api/mlbb/home`

| Parameter | Type | Notes |
|-----------|------|-------|
| `rankId` | positive int | Must be supplied **together with** `timeframeId` |
| `timeframeId` | positive int | Must be supplied **together with** `rankId` |

Leaderboards (`topHeroesByPickRate`, `topHeroesByWinRate`) only populate when both scope
parameters are present; otherwise they are empty arrays.

```bash
# Without scope — no leaderboards
curl "localhost:3000/api/mlbb/home"

# With scope
curl "localhost:3000/api/mlbb/home?rankId=1&timeframeId=1"
```

Supplying only one of the two produces `400 VALIDATION_ERROR` with an issue on the
missing field.

Fields not yet backed by data return empty arrays / `null`:
`topItems`, `latestPosts`, `currentMetaHeroes`, `recommendedHero`, `recommendedItem`.

---

### List items

`GET /api/mlbb/items`

| Parameter | Type | Default | Allowed |
|-----------|------|---------|---------|
| `search` | string (1–100) | — | Substring match |
| `category` | enum | — | `Attack`, `Attack & Magic`, `Attack, Magic & Defense`, `Defense`, `Magic`, `Movement` |
| `sort` | enum | `id_asc` | `id_asc`, `id_desc` |
| `limit` | int | 50 | 1–200 |
| `cursor` | string | — | From `nextCursor` |

```bash
curl "localhost:3000/api/mlbb/items?category=Defense&limit=10"
```

---

### List emblems

`GET /api/mlbb/emblems`

| Parameter | Type | Default | Allowed |
|-----------|------|---------|---------|
| `search` | string (1–100) | — | Substring match |
| `sort` | enum | `name_asc` | `name_asc`, `name_desc` |
| `limit` | int | 50 | 1–200 |
| `cursor` | string | — | From `nextCursor` |

```bash
curl "localhost:3000/api/mlbb/emblems?search=assassin"
```

---

### Latest patch

`GET /api/mlbb/patches/latest`

| Parameter | Type | Default |
|-----------|------|---------|
| `includeChanges` | boolean | `false` |

```bash
curl "localhost:3000/api/mlbb/patches/latest"
curl "localhost:3000/api/mlbb/patches/latest?includeChanges=true"
```

`404 NOT_FOUND` when no patch has been recorded.

---

### Patch by label

`GET /api/mlbb/patches/{label}`

`{label}` is the human-readable patch label, e.g. `1.9.24`. Accepts the same
`includeChanges` boolean. `404 NOT_FOUND` for unknown labels.

```bash
curl "localhost:3000/api/mlbb/patches/1.9.24"
```

---

### Patch changes

`GET /api/mlbb/patches/changes`

| Parameter | Type | Default | Allowed |
|-----------|------|---------|---------|
| `patchReleaseId` | string | — | Filter to one release |
| `subjectType` | enum | — | `hero`, `item`, `system`, `ui` |
| `subjectIdentifier` | string (1–100) | — | e.g. a hero name |
| `includeRelease` | boolean | `false` | Embed the parent release on each item |
| `sort` | enum | `created_at_desc` | `created_at_desc`, `created_at_asc` |
| `limit` | int | 50 | 1–200 |
| `cursor` | string | — | From `nextCursor` |

```bash
# All hero changes in the latest patch
curl "localhost:3000/api/mlbb/patches/changes?subjectType=hero&limit=20"

# Changes to one hero, with release metadata
curl "localhost:3000/api/mlbb/patches/changes?subjectType=hero&subjectIdentifier=Aamon&includeRelease=true"
```

---

## `/api/own` — composed APIs

Same envelope, no authentication. These assemble several services into one payload for
first-party use.

| Endpoint | Returns |
|----------|---------|
| `GET /api/own/home` | `homeApi.getSummary()` with no scope — leaderboards always empty |
| `GET /api/own/tier` | Same as `/api/mlbb/tier` |
| `GET /api/own/heroes/{hero}` | Single hero detail; `404` when missing |
| `GET /api/own/heroes-batch?ids=…` | Same as `/api/mlbb/heroes-batch`, without the `failed` count |

---

## `/api/auth` — authentication

### NextAuth catch-all

`GET|POST /api/auth/{…nextauth}`

Handled entirely by NextAuth v5 with a Google provider. Standard endpoints —
`/api/auth/signin`, `/api/auth/callback/google`, `/api/auth/session`, `/api/auth/signout`.
Requires `AUTH_SECRET`, plus `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` for Google.

---

## Non-`/api` HTTP surfaces

| Path | Type | Purpose |
|------|------|---------|
| `/llms.txt` | `text/markdown` | Site manifest for AI agents: purpose, section index, 8 latest articles. `force-static`, revalidates hourly. |
| `/sitemap.xml` | XML | Static pages + one URL per hero, generated from the database. |
| `/robots.txt` | text | Allows all, disallows `/api/`. |

---

## AI chat

### `POST /api/ai-chat`

MLBB-only chat against a configured OpenAI-compatible `/chat/completions` provider.
Requires `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL`. No authentication.

**Request body**

```json
{
  "messages": [
    { "role": "user", "content": "کانترهای Tigreal چی هستن؟" }
  ]
}
```

| Field | Rules |
|-------|-------|
| `messages` | 1–8 items; roles `user` \| `assistant` only |
| latest message | must be `user` |
| user `content` | non-empty after trim; max 1000 characters |
| assistant `content` | max 4000 characters |

The browser cannot set the system prompt, model, or provider URL. Optional
verified matchup context is loaded server-side for counter-style questions.

Assistant turns are replayed verbatim to the provider, so they are length-capped
too — otherwise a caller could push megabytes of tokens past the user-message
limit and bill the upstream provider for them.

**Success**

```json
{
  "success": true,
  "data": {
    "message": { "role": "assistant", "content": "…" },
    "usedVerifiedData": false
  }
}
```

`usedVerifiedData` is `true` when the reply was grounded in site matchup data.
The UI surfaces this as a "بر اساس داده‌های سایت" badge.

**Errors specific to this endpoint**

| Status | Code | Meaning |
|--------|------|---------|
| 429 | `RATE_LIMITED` | Per-IP limit exceeded. Includes a `Retry-After` header. |
| 502 | `AI_UNAVAILABLE` | Provider returned an error or malformed response. |
| 503 | `AI_NOT_CONFIGURED` | `AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL` is not set. |
| 504 | `AI_TIMEOUT` | Provider exceeded `AI_TIMEOUT_MS`. |

Clients should branch on `code`, never on the English `error` prose.

**Limits**

- Default 10 requests/minute/IP (`AI_RATE_LIMIT_RPM`); in-memory per process.
- Default max completion tokens `500` (`AI_MAX_TOKENS`).
- Default provider timeout `30000` ms (`AI_TIMEOUT_MS`).

Upstream errors are never forwarded raw; provider error text is logged
server-side and replaced with a safe message.

---

## Adding a new endpoint

1. **Do you need a new shape?** If an existing service returns what you need, reuse it.
   Otherwise add a method to `packages/api-client/src/services/*.ts` and a schema to
   `contracts/`.

2. **Create the route handler.** Put thin resource-shaped handlers in
   `src/app/api/mlbb/`, composed ones in `src/app/api/own/`.

```ts
import { heroesApi } from "@mlbb/api-client";
import { heroListInputSchema } from "@mlbb/api-client/contracts";
import { executeRoute, parseRouteInput, queryValue } from "@/lib/api";

export async function GET(request: Request) {
  return executeRoute(async () => {
    const { searchParams } = new URL(request.url);
    const input = parseRouteInput(heroListInputSchema, {
      search: queryValue(searchParams, "search"),
      // … every field the schema needs
    });

    return heroesApi.list(input);
  });
}
```

3. **Rules to follow**
   - Wrap everything in `executeRoute()` — never `try/catch` by hand, never return a raw
     `NextResponse` for errors.
   - Read query values with the helpers in `@/lib/api/validation`
     (`queryValue`, `queryList`, `queryNumber`, `queryBoolean`) so `undefined` and
     coercion stay consistent.
   - Validate with `parseRouteInput(<schema>, input)`.
   - Throw `ApiNotFoundError` when a lookup returns nothing; do not return `null` with a
     200.
   - Client Components may not import `@mlbb/api-client` — only
     `@mlbb/api-client/contracts` types.

4. **Add tests.** See `apps/web/tests/__tests__/app/api/` for route-level tests and
   `packages/api-client/tests/` for service and contract tests.

5. **Document it here.** Add a section to this file in the same PR.

---

## Related

- [Architecture](./architecture.md) — where each layer lives
- [Data Model](./data-model.md) — the records behind these responses
- [Development Guide](./development-guide.md) — testing and boundary rules