# Epic 4 Report

## S4.5 prerequisite — Read-only patch services

- Added validated latest, by-label, and paginated change-list services with conditional summary/detail return types.
- Preserved string cursors, bounded pages, stable database ordering, safe date mapping, and optional release metadata.
- Added shared Zod-to-API validation, database-error translation, typed cursor decoding, and page construction internals.
- Excluded `upsertPatchSnapshot`; the E5 mutation boundary remains unchanged.
- Validation passed: 7 focused tests, package typecheck, and package lint.
- S4.5 remains in progress until hero page composition and the final read facade are complete.

## S4.1 — Hero list, detail, and page-data services

- Added `heroesApi.list`, `getByName`, and `getPageData` with direct DTO returns and validated inputs.
- Preserved database ordering, decoded only plain numeric cursors, and mapped full pages to canonical cursor metadata.
- Composed hero detail, latest patch summary, and latest-release hero patch changes through read-only services.
- Normalized legacy spaced speciality labels to the canonical contract values.
- Exported only the `heroesApi` namespace from the server runtime; no patch mutation or E5 work was exposed.
- Validation passed: 12 focused service/mapper tests, package typecheck, and package lint.

## S4.2 — Batch, counter-option, and matchup services

- Added one-query batch retrieval with trimmed, lowercased, deduplicated names and explicit missing names.
- Added bounded counter options while preserving the existing `weak_against` counter-pick meaning.
- Added allowlisted relation-type matchup reads with stable database ordering and raw relation-id cursor metadata.
- Rejected wrong-domain cursors before database access and preserved N+1 regression coverage.
- Validation passed: 11 focused hero-service tests, package typecheck, and package lint.

## S4.3 — Statistic and home-summary services

- Added explicit hero/rank/timeframe statistic list/latest services and a bounded cross-hero leaderboard query.
- Added a paired optional rank/timeframe home input; omitted scope returns empty rate leaderboards without statistic queries.
- Composed truthful top-tier heroes, scoped leaders, and latest patch data with bounded concurrency.
- Kept unsupported top items, latest posts, recommendations, and synthetic current-meta values empty rather than fabricating data.
- Validation passed: 3 database-query tests, 7 API service tests, and package/database typecheck and lint.

## S4.4 — Emblem and item services

- Added paginated emblem and item services with detail-or-null reads and direct DTO mapping.
- Added positive-ID detail inputs and an item-category allowlist derived from the checked-in catalog seed.
- Normalized emblem object/array attributes and item JSON while preserving nullable database fields.
- Exported only the `emblemsApi` and `itemsApi` namespaces.
- Validation passed: 11 focused catalog/mapper tests, package typecheck, and package lint.

## S4.5 — Patch reads and complete read facade

- Completed latest, by-label, and paginated patch-change reads with summary/detail and optional-release DTOs.
- Constrained hero page patch changes to the latest release, avoiding mismatched historical data.
- Exported all six planned read namespaces and kept the patch object read-only.
- Proved the public surface contains no Prisma/db helpers, internal mappers, cursor utilities, or E5 mutation.
- Validation passed: 50 API-client tests, 21 database tests, package/database lint and typecheck, Turbo dependency execution, and both import-boundary smoke checks.

## Epic completion

- S4.1–S4.5 are complete.
- E5 mutation implementation and E6 web migration were not started.
- Final API-client statement coverage is 96.39%.
