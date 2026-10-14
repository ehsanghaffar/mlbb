# Architecture Overview

How MLBB Hub is put together, and — more importantly — **why** it is put together that way.

---

## System Design

MLBB Hub is a single deployable Next.js application. It is not a separate frontend +
backend pair; the "backend" is a set of route handlers and Server Components that live
inside the same Next process. The monorepo exists to enforce *layering*, not to enable
independent deployment.

```
┌───────────────────────────────────────────────────────────────────────┐
│  apps/web  —  Next.js 16 (App Router, React 19, Server Components)     │
│                                                                       │
│  Browser ──► src/app/(public)/…            page.tsx  (RSC, SEO, SSR)  │
│          ──► src/app/api/mlbb/…  route.ts  thin handlers → api-client  │
│          ──► src/app/api/own/…    route.ts  richer, composed payloads  │
│          ──► src/lib/server/data.ts       cached page-data loaders      │
│          ──► src/lib/api/*                response + validation helpers │
└───────┬───────────────────────────────────────────────┬───────────────┘
        │                                               │
        ▼                                               ▼
┌───────────────────────────┐              ┌──────────────────────────────┐
│ packages/api-client       │              │ packages/shared              │
│  server-only entry point  │              │  cn(), RTL/Persian utils     │
│  contracts/ (Zod schemas) │              │  blog engine (Markdown)      │
│  services/ (heroes, home, │              │  translate.ts (en→fa)        │
│    emblems, items,        │              │  config.ts (cache keys)      │
│    patches, statistics)   │              └──────────────────────────────┘
│  internal/ (errors,       │
│    cursors, pagination,   │              ┌──────────────────────────────┐
│    mappers, execution)    │              │ packages/ui                  │
└───────┬───────────────────┘              │  shadcn-style primitives     │
        │                                  │  globals.css (Tailwind v4)   │
        ▼                                  └──────────────────────────────┘
┌───────────────────────────┐
│ packages/db               │
│  prisma/schema.prisma     │
│  src/client.ts (pg pool + │
│    PrismaPg adapter)      │
│  src/queries/* (typed,    │
│    cursor-aware queries)  │
│  src/errors.ts (Prisma →  │
│    domain error mapping)  │
└───────┬───────────────────┘
        ▼
   PostgreSQL 16
```

### The two invariants

Everything else is a consequence of these:

1. **`apps/web` must never import `@mlbb/db`.** Data access flows through
   `@mlbb/api-client`. This keeps one error vocabulary, one validation boundary, and
   one place to add caching or logging.
2. **Client Components must only import `@mlbb/api-client/contracts`.** That subpath
   contains pure Zod schemas and TypeScript types — no Prisma, no `pg`. Server-only
   modules are additionally protected by the `server-only` package.

Both are machine-enforced by [`scripts/verify-boundaries.mjs`](../scripts/verify-boundaries.mjs),
which runs as part of `pnpm lint` and has its own test suite
(`pnpm run test:boundaries`).

---

## Directory Structure

```
mlbb/
├── apps/web/                     # The only deployable app
│   ├── content/blog/*.md         # Blog posts: YAML frontmatter + Markdown body
│   ├── public/                   # Images, OG cards, role/lane icon sets
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx        # Root layout: fonts, theme, nav, footer
│   │   │   ├── page.tsx          # Home / meta summary
│   │   │   ├── sitemap.ts        # Static + per-hero URLs for crawlers
│   │   │   ├── robots.ts         # Allows everything except /api/
│   │   │   ├── llms.txt/route.ts # Machine-readable site manifest for AI agents
│   │   │   ├── (public)/         # Route group — no URL prefix, purely organizational
│   │   │   │   ├── hero-tier/    # Tier list (SSR + client filter drawer)
│   │   │   │   ├── heroes/       # Directory + /heroes/[hero_name] detail pages
│   │   │   │   ├── counter-pick/ # Counter-pick helper
│   │   │   │   ├── emblem/       # Emblem browser
│   │   │   │   └── ai-chat/      # MLBB-only AI chat UI
│   │   │   ├── blog/             # /blog and /blog/[slug]
│   │   │   └── api/
│   │   │       ├── mlbb/         # Public read API (heroes, items, patches, …)
│   │   │       ├── own/          # Composed, higher-level read payloads
│   │   │       ├── ai-chat/      # OpenAI-compatible chat proxy (server-side)
│   │   │       └── auth/         # NextAuth catch-all
│   │   ├── components/           # App-specific UI (hero/, hero-tier/, home/, seo/…)
│   │   ├── lib/
│   │   │   ├── auth.ts           # NextAuth config (Google provider)
│   │   │   ├── api/              # executeRoute, routeSuccess/routeProblem, parseRouteInput
│   │   │   ├── ai/               # Chat provider, prompt, rate limit, schemas
│   │   │   └── server/data.ts    # React `cache()`-wrapped page loaders
│   │   └── proxy.ts              # Re-exports `auth` as the Next.js proxy/middleware
│   └── tests/__tests__/          # Jest tests mirroring src/
│
├── packages/api-client/          # Service layer — the only door to the DB
│   ├── src/
│   │   ├── index.ts              # "server-only" + public service/error exports
│   │   ├── contracts/            # Zod input schemas + DTO interfaces (client-safe)
│   │   ├── services/             # heroes, home, emblems, items, patches, statistics
│   │   └── internal/             # errors, execution, cursor, pagination, mappers
│   └── tests/                    # unit + integration
│
├── packages/db/                  # Persistence layer
│   ├── prisma/schema.prisma      # Source of truth for the data model
│   ├── prisma/initial-data/      # Checked-in JSON snapshots used by the seed
│   ├── prisma/seed.ts            # Upserts snapshots, then applies patch notes
│   └── src/
│       ├── client.ts             # pg Pool + PrismaPg adapter, singleton in dev
│       ├── errors.ts             # Prisma error codes → DatabaseError subclasses
│       ├── queries/              # heroes, statistics, emblems, items, patches
│       └── types.ts              # Record + query interfaces per table
│
├── packages/shared/              # Cross-cutting, framework-light helpers
│   ├── src/lib/{utils,config,translate}.ts
│   ├── src/lib/blog/             # Markdown → typed post objects
│   └── src/hooks/{use-mobile,use-rtl}.ts
│
├── packages/ui/                  # Design system
│   ├── src/components/*.tsx      # button, card, dialog, sidebar, table, tabs, …
│   └── src/styles/globals.css    # Tailwind v4 theme tokens
│
├── packages/eslint-config/       # Flat ESLint configs (base, next)
├── packages/typescript-config/   # base.json + nextjs.json tsconfig presets
└── scripts/                      # boundary verifier, integration runner, smoke test
```

---

## Request Flow

### 1. Server-rendered page (the common case)

A visitor opens `/heroes/Aamon`.

```
[1] apps/web/src/app/(public)/heroes/[hero_name]/page.tsx
        │ generateMetadata() and the page body both call:
        ▼
[2] apps/web/src/lib/server/data.ts  →  getHeroPageData(hero)
        │  wrapped in React cache() → one DB round-trip per request
        ▼
[3] @mlbb/api-client  →  heroesApi.getPageData({ hero })
        │  parseInput(heroDetailInputSchema, input)   ← Zod validation
        │  executeDatabaseOperation(() => findHeroByName(...))
        ▼
[4] @mlbb/db  →  packages/db/src/queries/heroes.ts
        │  Prisma include: statistics, relations, skills, extraSkills,
        │  ranks, discussionPosts, relatedHeroes, guides{builds}
        ▼
[5] PostgreSQL
        │
        ▼
[6] mappers/heroes.ts  →  record shape becomes HeroDetailDto (camelCase, ISO dates)
        │
        ▼
[7] Back in the page: HeroSchema JSON-LD + BreadcrumbSchema + HeroHeader + HeroMatchups
```

The mapper step matters: the database uses `snake_case` columns and `Date` objects;
the DTO uses `camelCase` and ISO-8601 strings. JSON serialization would otherwise
leak raw record shapes into the client bundle and into API responses.

### 2. API route

```
GET /api/mlbb/heroes?roles=Assassin,Mage&sort=score_desc&limit=50

[1] src/app/api/mlbb/heroes/route.ts
        │ new URL(request.url) → searchParams
        │ parseRouteInput(heroListInputSchema, {…raw query values…})
        ▼
[2] lib/api/response.ts → executeRoute(async () => heroesApi.list(input))
        │  try  → routeSuccess(data)
        │  catch→ routeErrorResponse(error)
        ▼
[3] @mlbb/api-client  →  parseInput again (defensive) → listHeroes() + mapHeroSummary
        ▼
[4] @mlbb/db → PostgreSQL
        ▼
[5] createPage(records, limit, items)  →  { items, nextCursor }
        ▼
200 { "success": true, "data": { "items": [...], "nextCursor": "eyJpZCI6MTIzfQ" } }
```

`executeRoute` is the only place HTTP semantics live, which is why route handlers stay
short and uniform.

### 3. Client-side interaction

```
Component with "use client" (e.g. hero-tier/filter-drawer.tsx)
        │  imports TYPES only:
        ▼
import type { HeroSummaryDto } from "@mlbb/api-client/contracts"   ✅ allowed
        │  fetches JSON:
        ▼
fetch("/api/mlbb/heroes?roles=Assassin")
        │
        ▼
Route handler → api-client → db → response
```

Note the two-step: the *type* comes from the shared contracts package (compile-time
only), while the *data* arrives over HTTP. A Client Component never links the database
client into the browser bundle.

---

## The Data Access Layer, in Detail

`@mlbb/api-client` is not a thin wrapper — it is the boundary where three concerns meet.

**Contracts (`src/contracts/`)** — Zod schemas for every input, TypeScript interfaces for
every output. These are the public, versionable API of the package and the only part
client components may import.

```ts
export const heroListInputSchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  roles: z.array(heroRoleSchema).max(10).optional(),
  lanes: z.array(heroLaneSchema).max(10).optional(),
  tiers: z.array(heroTierSchema).max(10).optional(),
  sort: heroListSortSchema.default("score_desc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),   // coerces, defaults to 50, caps at 200
});
```

**Services (`src/services/`)** — one function per use case. Every function follows the
same three steps: validate → query → map.

```ts
async function list(input: HeroListInput = {}): Promise<Page<HeroSummaryDto>> {
  const parsedInput = parseInput(heroListInputSchema, input);          // 1. validate
  const records = await executeDatabaseOperation(() =>
    listHeroes({ ...parsedInput, cursor: decodeNumericCursor(parsedInput.cursor) }),
  );                                                                   // 2. query
  return createPage(records, parsedInput.limit, records.map(mapHeroSummary)); // 3. map
}
```

**Internals (`src/internal/`)** — the shared machinery:

| Module | Responsibility |
|--------|----------------|
| `errors.ts` | `ApiError` hierarchy; `translateDatabaseError()` maps DB errors to API errors |
| `execution.ts` | `executeDatabaseOperation()` — the single try/catch that wraps DB access |
| `service.ts` | `parseInput()` — schema validation that throws `ApiValidationError` |
| `cursor.ts` | Opaque base64url cursors with re-encode verification |
| `pagination.ts` | `createPage()`, numeric/string cursor decoding |
| `mappers/*` | Record → DTO translation (naming, dates, `Json` values) |

---

## Error Translation Chain

Errors are translated twice, deliberately, so no layer leaks its own vocabulary upward.

```
Prisma error (P2025 "record not found")
    │  packages/db/src/errors.ts → translateDatabaseError()
    ▼
DatabaseNotFoundError   (code: "DATABASE_NOT_FOUND")
    │  api-client/internal/errors.ts → translateDatabaseError()
    ▼
ApiNotFoundError        (code: "NOT_FOUND")
    │  apps/web/src/lib/api/response.ts → routeErrorResponse()
    ▼
HTTP 404  { "success": false, "code": "NOT_FOUND", "error": "Resource not found" }
```

The mapping table in `packages/db/src/errors.ts`:

| Prisma code | Database error |
|-------------|----------------|
| `P2025` | `DatabaseNotFoundError` |
| `P2002` | `DatabaseConflictError` (unique constraint) |
| `P2003` | `DatabaseConflictError` (missing related record) |
| `P2034` | `DatabaseConflictError` (transaction conflict) |
| anything else | `DatabaseQueryError` |

The HTTP layer then maps API errors to status codes. Anything unrecognized becomes
`INTERNAL_ERROR` and is logged with `console.error("[API] Unhandled route error", …)`
— client messages are always generic, never raw database text.

---

## Pagination Model

The API uses **opaque keyset cursors**, never offsets. Why: offset pagination degrades
and can duplicate or skip rows when the underlying tier list is rewritten between
requests — which for MLBB meta data happens on every patch.

```
Client                                   Database
  │ GET ?limit=50
  │ ───────────────────────────────────►  ORDER BY … LIMIT 51
  │ ◄───────────────────────────────────  first 50 rows + one lookahead row
  │ { items: [...50], nextCursor: "eyJpZCI6MTAwfQ" }
  │
  │ GET ?limit=50&cursor=eyJpZCI6MTAwfQ
  │ ───────────────────────────────────►  WHERE id > 100 ORDER BY … LIMIT 51
  │ ◄───────────────────────────────────
```

The cursor is `base64url(JSON.stringify({ id }))`. On decode, the package re-encodes the
parsed position and compares it to the original string — a cheap defence against
tampered or malformed cursors. `createPage` only emits a `nextCursor` when a full page
came back, so an empty `nextCursor` on the last page costs no extra query.

---

## Caching

Three different mechanisms, deliberately separated:

1. **`unstable_cache` / route segment caching** — Next.js handles HTTP caching. The
   `llms.txt` route opts in explicitly with `dynamic = "force-static"` and
   `revalidate = 3600`.
2. **React `cache()`** — `src/lib/server/data.ts` wraps every page loader. Within a
   single request, `getHeroPageData("Aamon")` called by both `generateMetadata()` and
   the page body runs the query **once**.
3. **`CACHE_KEYS` in `@mlbb/shared/config.ts`** — reserved Redis-style key namespace
   (`mlbb:heroes`, `mlbb:hero:`, `mlbb:tier-list`, `mlbb:home`, `mlbb:translate:`).
   These are the intended keys for a future Redis layer; no Redis client is wired up yet.

---

## Pages (App Router)

| Route | File | Data source | Rendering |
|-------|------|-------------|-----------|
| `/` | `app/page.tsx` | `getHomeSummary()` | RSC + client islands |
| `/hero-tier` | `app/(public)/hero-tier/page.tsx` | `getTierPageData()` | SSR, then `<HeroTierClient>` for filters |
| `/heroes` | `app/(public)/heroes/page.tsx` | `getHeroDirectory()` | RSC |
| `/heroes/[hero_name]` | `app/(public)/heroes/[hero_name]/page.tsx` | `getHeroPageData(hero)` | RSC + JSON-LD |
| `/counter-pick` | `app/(public)/counter-pick/page.tsx` | `getCounterOptions()` | Client-interactive |
| `/emblem` | `app/(public)/emblem/page.tsx` | `getEmblems()` | RSC + client search |
| `/blog`, `/blog/[slug]` | `app/blog/**` | `@mlbb/shared/blog` from `content/blog/*.md` | Static / ISR |

Conventions worth knowing:

- **`(public)` is a route group.** Parentheses create no URL segment; the group exists
  to organize public pages that share a layout without affecting `/`.
- **Dynamic `params` are Promises.** In Next.js 16, `params` must be awaited:
  `{ params }: { params: Promise<{ hero: string }> }`.
- **Pages degrade, they do not crash.** Data loaders are wrapped in `try/catch`; on
  failure the page renders an amber "data unavailable" banner instead of a 500. This
  matters because tier data is refreshed by cron and can be momentarily absent.
- **Dynamic metadata for SEO.** Hero pages generate title, description, keywords,
  canonical URL, OpenGraph and Twitter cards from the hero record.

---

## SEO and Discoverability

The site treats search and AI crawlers as first-class consumers:

- `app/sitemap.ts` — static pages with tuned `changeFrequency`/`priority`, plus one URL
  per hero (paginated at 200 per request).
- `app/robots.ts` — allow everything, disallow `/api/`.
- `app/llms.txt/route.ts` — a `text/markdown` manifest describing the site's purpose,
  main sections and the 8 most recent published articles, in Persian.
- `components/seo/structured-data.tsx` — JSON-LD `HeroSchema` and `BreadcrumbSchema`.

---

## Authentication

Minimal and deliberately out of the data path.

- `src/lib/auth.ts` — NextAuth v5 (beta) with a single Google provider.
- `src/app/api/auth/[... nextauth]/route.ts` — re-exports `handlers` as `GET`/`POST`.
- `src/proxy.ts` — `export { auth as proxy } from "@/lib/auth"`, the Next 16 rename of
  middleware.

No API route currently requires a session. The `/api/own/*` family is a naming
distinction for composed, higher-level payloads, **not** an authorization boundary —
see [API Reference](./api-reference.md#api-own).

---

## Build and Deploy

Turbo drives the task graph (`turbo.json`):

```
@mlbb/db#build (prisma generate)  ──┐
                                     ├──► @mlbb/web#build (next build)
@mlbb/api-client, @mlbb/ui,          │
@mlbb/shared                        ┘
```

- `@mlbb/web#build` explicitly `dependsOn` `["^build", "@mlbb/db#build"]` — the Prisma
  client must exist before Next.js compiles.
- `@mlbb/db#build` declares the `DATABASE_URL*` env vars it needs so Turbo's cache
  keying is correct.
- `apps/web/vercel.json` sets `buildCommand: "turbo run build"` so Vercel builds from
  the repo root through the same graph locally and in CI.
- `next.config.ts` sets `transpilePackages: ["@mlbb/api-client", "@mlbb/db",
  "@mlbb/shared", "@mlbb/ui"]` — workspace packages ship TypeScript source, not build
  output.
- `images.unoptimized: true` — the app serves external hero art directly.

The boundary verifier asserts these four properties, so a deployment cannot silently
drift from local behaviour.

---

## Key Design Decisions

### Why a monorepo with one app?

**Context.** The whole product is a read-mostly content site over one dataset.
Independent deployment would add CI/CD surface with no benefit.

**Decision.** pnpm workspaces + Turborepo, five packages, one deployable.

**Reasoning.** The value is *layering enforcement*: `api-client` cannot be bypassed,
because `@mlbb/db` has an explicit `exports` map and `apps/web` is forbidden from
declaring it as a dependency at all. In a single-package repo this would be a lint
rule that people disable; here it is a build-graph fact.

**Trade-off.** More `package.json` boilerplate, and workspace packages must be
re-transpiled by Next.

### Why Zod contracts instead of hand-written types?

Contracts are the *only* thing client components may import, so they must be
dependency-free and runtime-valid. Zod gives one definition that produces both the
runtime validator (server) and the inferred type (both sides). The `createLimitSchema()`
helper encodes the shared "coerce, default, cap" behaviour in one place.

### Why keyset cursors instead of offsets?

Meta data is rewritten wholesale on patch day. With `OFFSET`, page 2 of a paginated
browse can repeat or skip heroes mid-session, and deep offsets get slower the further
you go. Keyset pagination on a stable `id` keeps pages stable under concurrent writes.

### Why two error vocabularies instead of one?

`@mlbb/db` is storage-agnostic and should not know about HTTP. `@mlbb/api-client`
should not leak Prisma codes to consumers. The translation chain keeps each package's
concern local and makes the mapping testable in isolation.

### Why React `cache()` instead of a data-fetching library?

React 19's `cache()` dedupes per request with zero configuration and no global state.
For a site whose data is read a handful of times per request, a SWR/React-Query-style
client cache would add a provider, a bundle and a hydration story for no gain.

### Why checked-in JSON snapshots instead of a live upstream API call?

The dataset is stable enough that a build-time fetch would be a liability: builds
would break when a third party rate-limits, and content could change under a
published URL. `prisma/initial-data/*.json` makes every environment reproducible, and
`prisma:seed` is the single ingestion path.

---

## Extension Points

| To add… | Do this |
|---------|---------|
| A new read endpoint | Add a route handler under `src/app/api/mlbb/` using `executeRoute` + `parseRouteInput`. Reuse an existing contract; only add a new one in `contracts/` if the shape differs. |
| A new service method | Add a function in `src/services/*.ts`: validate with `parseInput`, query via `@mlbb/db`, map via `internal/mappers/`, return a `Page<T>` when the result is a list. Export it from `src/index.ts`. |
| A new query | Add it to the matching `packages/db/src/queries/*.ts` module and export it through the package's `exports` map. Adding an export path means adding it to `allowedDbExports` in `verify-boundaries.mjs`. |
| A new UI component | Prefer `packages/ui` (design system) for primitives; keep app-specific composites in `apps/web/src/components/`. |
| A new blog post | Drop a Markdown file with frontmatter into `apps/web/content/blog/`. |
| A new client-side capability | Fetch from `/api/mlbb/*`. If you need a new shape, add an `/api/own/*` route. |

---

## Related

- [Getting Started](./getting-started.md) — run it locally
- [API Reference](./api-reference.md) — every endpoint, with curl examples
- [Data Model](./data-model.md) — schema, query functions, seeding
- [Development Guide](./development-guide.md) — conventions, testing, boundaries