# Epic 6 Report

## S6.1 — API-client contracts and runtime wiring

- Added `@mlbb/api-client` as a web workspace dependency and included it in Next.js `transpilePackages`.
- Replaced database-facing shared DTO imports with the client-safe `@mlbb/api-client/contracts` entry.
- Kept the server runtime restricted to server components, layouts, the sitemap, and the scheduler.
- Preserved the existing client-side search, filter, sort, and view behavior.
- Proved that no client component imports the server runtime and no web source imports the legacy database-facing shared DTO module.

## S6.2 — Home and hero-tier server rendering

- Migrated the home page to `homeApi.getSummary` and preserved empty, unsupported-scope, and failure states.
- Migrated the hero-tier page and structured-data layout to `heroesApi.list` and `patchesApi.getLatest` through canonical DTOs.
- Added a server-only app data boundary using React `cache` for request-local deduplication without a cross-request cache.
- Traversed all hero-list cursor pages before handing complete datasets to the existing client filters.
- Added page-state and request-cache tests for success, no-statistic-scope, empty, and failure behavior.

## S6.3 — Hero directory and detail rendering

- Migrated the hero directory to the paginated `heroesApi.list` service.
- Migrated both hero metadata and page rendering to the same `heroesApi.getPageData` result.
- Removed exact-case record comparison, so valid case-insensitive hero URLs no longer produce false not-found responses.
- Preserved missing-hero not-found behavior, database-failure UI, canonical metadata, and in-memory filtering.
- Added focused tests for case-insensitive lookup, missing heroes, service failures, and request-local metadata/page deduplication.

## S6.4 — Counter-pick and emblem rendering

- Migrated counter-pick to `heroesApi.getCounterOptions` and canonical counter/matchup DTOs.
- Migrated emblems to `emblemsApi.list`, including cursor traversal for the complete client-filtered dataset.
- Preserved existing search, filters, empty states, and error states.

## S6.5 — Sitemap and scheduler entry points

- Migrated sitemap hero enumeration to `heroesApi.list` with complete cursor traversal while preserving static and blog entries.
- Migrated scheduler home and tier refresh reads to `homeApi` and `heroesApi` without representing them as actual cache invalidation.
- Added multi-page sitemap and scheduler service-call tests.
- Confirmed neither entry point imports `@mlbb/db` and no Redis or cross-request cache dependency was added.
- Remaining direct database-action imports are confined to HTTP/cron route files reserved for E7.

## Validation

- Web lint passed with zero warnings.
- Web TypeScript typecheck passed.
- All 8 web Jest suites passed: 36 tests.
- Next.js 16.1.0 production build passed with Turbopack, including server-only import verification and 26 generated routes/pages.
- Boundary scans found no legacy shared DTO imports, no client-component server-runtime imports, and no non-route database imports.

## Epic completion

- S6.1–S6.5 are complete.
- E7 HTTP route migration was not started.
