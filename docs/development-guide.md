# Development Guide

Conventions, tooling and workflow for contributing to MLBB Hub.

---

## Toolchain

| Tool | Purpose | Config |
|------|---------|--------|
| pnpm 12.x | Package manager + workspaces | `pnpm-workspace.yaml`, `devEngines` in `package.json` |
| Turborepo | Task graph, caching, affected builds | `turbo.json`, `packages/*/turbo.json` |
| TypeScript 5.9 | Types | `packages/typescript-config/{base,nextjs}.json` |
| ESLint 9 | Linting (flat config) | `packages/eslint-config/{base,next}.mjs` |
| Jest 30 + ts-jest | Unit and integration tests | per-package `jest.config.cjs` |
| Prettier 3 | Formatting | root `pnpm run format` |
| Prisma 7 | Schema, migrations, seed | `packages/db/prisma.config.ts` |
| Next.js 16 | App Router, RSC, route handlers | `apps/web/next.config.ts` |
| Tailwind CSS 4 | Styling | `packages/ui/src/styles/globals.css` |

---

## The day-to-day commands

```bash
pnpm dev                    # Start the dev server (port 3000, inspector enabled)
pnpm typecheck              # tsc --noEmit across every package
pnpm lint                   # Boundary check, then ESLint (max-warnings 0)
pnpm test                   # Boundary tests, then all unit tests
pnpm test:coverage          # Coverage per package
pnpm test:integration       # Real-database tests (ephemeral DB on :5433)
pnpm smoke:preview          # Production build + key-route smoke test
pnpm format                 # Prettier write
pnpm clean                  # Nuke node_modules, .next, .turbo, dist
```

Package-scoped:

```bash
pnpm --filter @mlbb/db test
pnpm --filter @mlbb/api-client test:coverage
pnpm --filter web dev          # the web app's package name is "web"
```

---

## Dependency Boundaries

This is the codebase's central invariant, enforced by
`scripts/verify-boundaries.mjs` and its test (`scripts/verify-boundaries.test.mjs`).

```bash
pnpm run check:boundaries     # lint-level check
pnpm run test:boundaries      # tests for the checker itself
```

### The rules

1. **`apps/web` must not import `@mlbb/db`** — nor `@prisma/*`, nor `prisma`.
   Data access goes through `@mlbb/api-client`.
2. **`apps/web/package.json` must not declare `@mlbb/db`** as a dependency.
3. **Client Components (`"use client"`) must not import `@mlbb/api-client`** —
   only `@mlbb/api-client/contracts`.
4. **`@mlbb/db` may export only the seven approved subpaths** (`./errors`,
   `./queries/{heroes,statistics,emblems,items,patches,types}`), and each must resolve.
5. **`packages/db` must not depend on `@mlbb/shared`** — storage stays independent.
6. **`@mlbb/shared` must not export `./types*`** — the legacy database-era type barrel
   must not come back.
7. **`turbo.json` must keep `@mlbb/web#build` depending on `@mlbb/db#build`.**
8. **`apps/web/vercel.json` must build with `turbo run build`**, not `next build`
   directly, so production uses the same dependency graph as local.
9. **`next.config.ts` must list `@mlbb/api-client` and `@mlbb/db` in
   `transpilePackages`.**
10. **These legacy files must not exist:**
    - `packages/db/src/actions/own-api.actions.ts`
    - `packages/shared/src/types/mlbb-data.ts`
    - `packages/shared/src/types/prisma.ts`

The checker is a plain-text scanner over `apps/web/src` and `apps/web/tests`, skipping
`.next`, `coverage`, `dist`, `node_modules` and `out`.

### If the boundary checker fails

| Message | Fix |
|---------|-----|
| `forbidden database import @mlbb/db/...` | Add the function you need to `@mlbb/db`'s exports and call it from `@mlbb/api-client`, then use that from the app. |
| `client modules must import only @mlbb/api-client/contracts` | Split types (import from `/contracts`) from data (fetch from a Server Component or `/api`). |
| `forbidden public export` | Remove the export, or extend `allowedDbExports` **and** the `exports` map deliberately. |
| `approved export does not resolve` | The path is in the allow-list but missing from `package.json` `exports`. |
| `legacy file must not exist` | The file was reintroduced by a merge. Delete it. |

---

## TypeScript Conventions

From `packages/typescript-config/base.json`:

```jsonc
{
  "strict": true,
  "noUncheckedIndexedAccess": true,  // arr[0] is T | undefined
  "allowImportingTsExtensions": true, // import "./x.ts" — required, ESM style
  "moduleResolution": "bundler",
  "isolatedModules": true,
  "target": "ES2017",
  "jsx": "react-jsx",
  "noEmit": true
}
```

Consequences you will meet immediately:

- **`noUncheckedIndexedAccess`** — `items[0]` is `T | undefined`. Use `?.` or `.at(0)`
  with a guard.
- **`.ts` extensions in relative imports are required** (`import { prisma } from
  "../client.ts"`). This is not a typo.
- **`isolatedModules`** — use `export type { X }` for type-only re-exports.

### Three record vocabularies, on purpose

```
DB row  →  Record  →  DTO
snake_case   snake_case   camelCase
Date         Date         ISO string
unknown Json  unknown      typed (HeroRole[], JsonValue, …)
```

`packages/db/src/queries/types.ts` holds `*Record` interfaces;
`packages/api-client/src/contracts/` holds `*Dto` interfaces. Mappers in
`internal/mappers/` do the translation. Never skip a layer — a `Date` that leaks into a
DTO serializes to a string anyway, but a `Date` that leaks into a page will throw during
SSR.

### Zod at every boundary

Schemas live in `packages/api-client/src/contracts/`. Every service function validates
first:

```ts
const parsedInput = parseInput(heroListInputSchema, input);
```

Reuse `createLimitSchema(default, max)` for list limits and `cursorSchema` for cursors —
that is where the shared limits (`DEFAULT_LIST_LIMIT = 50`, `MAX_LIST_LIMIT = 200`,
`CURSOR_MAX_LENGTH = 512`) are enforced.

---

## React and Next.js Conventions

**Server Components by default.** Add `"use client"` only for interactivity:
event handlers, state, browser APIs, `useEffect`.

```tsx
// Server Component — default
export default async function HeroTierPage() {
  const data = await getTierPageData();
  return <HeroTierClient initialHeroes={data.heroes} />;
}
```

**Params are Promises in Next 16.**

```tsx
export default async function Page({ params }: { params: Promise<{ hero: string }> }) {
  const { hero } = await params;
}
```

**Use the loaders in `src/lib/server/data.ts`.** They are wrapped in React `cache()`, so
calling one from both `generateMetadata()` and the page body runs a single query.
Prefer `getHeroPageData(hero)` over `heroesApi.getPageData({ hero })` inside pages.

**Degrade, don't crash.** Data loaders in pages are wrapped in `try/catch` and render an
amber banner on failure. Tier data is refreshed out-of-band and can be temporarily
unavailable; a 500 would be worse than a banner.

**Dynamic metadata for SEO.** Hero pages export `generateMetadata()` built from the
hero record — title, description, keywords, canonical, OpenGraph, Twitter.

**Route groups.** `(public)` organizes pages without adding a URL segment.

---

## Naming and File Placement

| Kind | Convention | Example |
|------|-----------|---------|
| API route handler | `route.ts` | `src/app/api/mlbb/heroes/route.ts` |
| Page | `page.tsx` | `src/app/(public)/hero-tier/page.tsx` |
| Loading UI | `loading.tsx` | `src/app/(public)/hero-tier/loading.tsx` |
| Not found | `not-found.tsx` | `src/app/(public)/heroes/[hero_name]/not-found.tsx` |
| DB query | verb + noun plural | `listHeroes`, `findHeroByName`, `listPatchChanges` |
| Service method | verb | `list`, `getByName`, `getMatchups` |
| Mapper | `map<Thing>` | `mapHeroDetail`, `mapMatchup` |
| Contract schema | `<thing><Action>InputSchema` | `heroListInputSchema` |
| DTO | `<Thing>Dto` | `HeroDetailDto` |
| Error | `<Domain><Kind>Error` | `ApiValidationError`, `DatabaseNotFoundError` |

Component directories group by feature (`components/hero/`, `components/hero-tier/`,
`components/home/`), not by type. Shared primitives belong in `packages/ui`.

---

## Styling

- Tailwind CSS v4 with theme tokens in `packages/ui/src/styles/globals.css`.
- `cn()` from `@mlbb/shared/utils` merges conditional classes and resolves conflicts
  (`clsx` + `tailwind-merge`). Never build class strings by hand.
- The app is RTL-first. Use logical utilities where possible and rely on the document
  `dir` rather than left/right.
- Persian digits and dates: `toPersianNumber`, `formatPersianNumber`,
  `formatPersianDate`, `formatPersianRelativeTime` from `@mlbb/shared/utils`.

---

## Testing

| Suite | Location | Run |
|-------|----------|-----|
| Web unit | `apps/web/tests/__tests__/` | `pnpm --filter web test` |
| api-client unit | `packages/api-client/tests/*.test.ts` | `pnpm --filter @mlbb/api-client test` |
| api-client integration | `packages/api-client/tests/integration/` | `pnpm test:integration` |
| db unit | `packages/db/tests/*.test.ts` | `pnpm --filter @mlbb/db test` |
| db integration | `packages/db/tests/integration/` | `pnpm test:integration` |
| Boundary checker | `scripts/verify-boundaries.test.mjs` | `pnpm run test:boundaries` |

The web app uses `next/jest` with `jsdom`, aliasing `@/` → `src/`.
Mocks for Next and Prisma live in `apps/web/tests/__mocks__/`.

### What to test

| Layer | Test |
|-------|------|
| Contracts | Defaults, coercion, enum rejection, length caps (`contracts.test.ts`) |
| Cursors | Round-trip, tamper detection, wrong-id-type rejection (`cursor.test.ts`) |
| Mappers | snake_case → camelCase, `Date` → ISO string (`mappers.test.ts`) |
| Errors | Prisma code → DatabaseError → ApiError → HTTP status (`errors.test.ts`) |
| Services | Called with the right query, returns the right DTO shape |
| Route handlers | Success envelope, 404 path, 400 on invalid query (`apps/web/tests/__tests__/app/api/`) |
| Pages | Rendered output and the degraded banner on failure |
| Boundaries | The verifier itself, in `verify-boundaries.test.mjs` |

**Important:** tests that change the boundary rules must change
`verify-boundaries.test.mjs` in the same PR. A weakened rule with an unchanged test is a
silent architecture regression.

---

## Git Workflow

```bash
git switch -c feat/hero-insight-panel
# … work …
pnpm typecheck && pnpm lint && pnpm test
git add -A && git commit
```

- One logical change per commit; keep unrelated refactors out.
- Never commit `.env`, `node_modules`, `.next`, `coverage`, or
  `packages/db/generated/` (all gitignored).
- Update the docs in the same PR when you change behaviour. This folder is the
  reference; stale docs are bugs.

---

## Adding Common Things

### A new page

1. Create `src/app/(public)/<name>/page.tsx` (plus `loading.tsx` if the load is slow).
2. Add a loader in `src/lib/server/data.ts` wrapped in `cache()`.
3. Add the URL to `app/sitemap.ts` with a sensible `changeFrequency` and `priority`.
4. Add a nav entry if it belongs in the main navigation.

### A new API endpoint

See [API Reference → Adding a new endpoint](./api-reference.md#adding-a-new-endpoint).

### A new reusable UI component

1. Decide: app-specific composite, or a design-system primitive?
2. Primitives go in `packages/ui/src/components/` following the existing shadcn-style
   pattern (`cn()`, `cva()` variants, `React.ComponentPropsWithoutRef`).
3. Export it via `packages/ui`'s `./components/*` export pattern.
4. Composites go in `apps/web/src/components/<feature>/`.

### A new blog post

Create `apps/web/content/blog/<slug>.md` with frontmatter:

```yaml
---
title: "…"
slug: "…"
excerpt: "…"
author: { name: "…", role: "…", image: "…" }
date: "2026-10-14"
category: "Meta Analysis"
tags: ["…"]
image: "/articles/….png"
featured: false
published: true
---
```

`validateUniqueSlugs()` runs over the directory; duplicate slugs break the blog index.

---

## Performance Notes

- **Paginate at the DB, not in memory.** `getTierPageData()` loops the heroes service at
  200 per page rather than fetching everything at once — keep that pattern.
- **Use `cache()` loaders in Server Components.** They dedupe within a request.
- **Select explicit columns.** Every query module has a `select` constant; adding fields
  there is a deliberate act, not a default.
- **Tie-break every `orderBy`.** Keyset pagination is only correct with a total order.
- **Mind `Pool.max: 7`.** If you see `Too many connections` in production, the fix is a
  pooler or a lower concurrency, not a bigger pool.

---

## Environment-Specific Behaviour

| Variable | Development | Production |
|----------|-----------|------------|
| `NODE_ENV` | `development` — Prisma client cached on `globalThis` | `production` — no global cache, fresh client |
| `DATABASE_URL` | local container on `5432` | pooled host (often port `5432` through a pooler) |
| `AUTH_SECRET` | any random string | a real long random secret |
| `AUTH_GOOGLE_*` | optional | required for sign-in |
| `RAPID_API_KEY` | optional; translations fall back to the English source | recommended |

`apps/web/vercel.json` builds via `turbo run build` so production follows the same
dependency graph — including `@mlbb/db#build` (Prisma generate) — as local.

---

## Troubleshooting Reference

| Symptom | Cause | Fix |
|---------|-------|-----|
| Stale Prisma types | client not regenerated | `pnpm run prisma:generate` |
| `arr[0]` possibly undefined | `noUncheckedIndexedAccess` | guard with `?.` or `at()` |
| Relative import needs `.ts` | ESM resolution setting | add the extension |
| Boundary violation | app importing the DB directly | go through `@mlbb/api-client` |
| `NEXT_PUBLIC_APP_URL` undefined in `absoluteUrl()` | env not set | set it, or use a literal URL |
| Jest cannot resolve a workspace package | `moduleNameMapper` missing | mirror the path alias in `jest.config` |
| Turbo cache serves a stale build | input glob excludes the changed file | clear with `pnpm --filter <pkg> clean` |

---

## Related

- [Getting Started](./getting-started.md)
- [Architecture](./architecture.md)
- [API Reference](./api-reference.md)
- [Data Model](./data-model.md)