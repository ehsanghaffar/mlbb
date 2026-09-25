# Epic 7 Report

## S7.1 — Shared route validation and error mapping

- Added shared URL query/path transport helpers while keeping allowlists, limits, coercion, and defaults in the existing contract schemas.
- Added one success envelope and one safe problem envelope for all migrated routes.
- Mapped validation, not-found, conflict, data-access, unexpected, and cron-unauthorized failures to `400`, `404`, `409`, `500`, and `401` respectively.
- Validation issues expose only field paths and safe validation messages.
- Unexpected and data-access failures never return raw exception or database messages.
- Added focused helper tests for malformed input, batch limits, every required status mapping, and raw-message suppression.

## S7.2 — Canonical and cron route migration

- Migrated canonical home, tier, hero-detail, and hero-batch routes to the public api-client namespaces.
- Preserved the existing canonical success messages and batch count/failure shape.
- Corrected missing canonical heroes to `404` and retained the shared 50-name batch cap.
- Migrated all cron handlers to api-client reads without claiming cache invalidation.
- Preserved the existing production cron authorization rule: any Bearer authorization header remains accepted as before.
- Added canonical and cron tests for scope pairing, cursor traversal, not-found behavior, limits, authorization, partial reads, and safe failures.

## S7.3 — Paginated and domain read endpoints

- Added read-only routes for hero lists, hero matchups, counter options, emblems, items, latest patches, labeled patches, and patch changes.
- Added validated cursor, limit, search, category, relation, sort, filter, release, and change-inclusion query handling.
- Patch summary routes omit changes by default and include them only when explicitly requested.
- Matchup routes require the contract allowlisted relation type.
- Counter options retain the fixed 200-record service contract.
- No POST, PUT, PATCH, DELETE, `upsertSnapshot`, or other mutation route was created.

## S7.4 — `/api/own/*` compatibility wrappers

- Preserved all four legacy paths: home, tier, hero detail, and hero batch.
- Replaced every database-action import with api-client calls.
- Preserved practical success envelopes, including the legacy message and batch count fields.
- Retained case-insensitive hero lookup and corrected missing heroes to `404`.
- Added compatibility tests for each legacy path and its shared validation behavior.

### Legacy route removal gate

- The `/api/own/*` wrappers may be removed only after external consumer/usage verification and an agreed release observation period.
- Repository searches showing no internal callers are not sufficient removal evidence.

## S7.5 — Route contract coverage

- Replaced obsolete database-action mocks with api-client mocks.
- Added route and helper coverage for `200`, `400`, `401`, `404`, `409`, and `500` responses.
- Proved raw database and unexpected exception messages are absent from responses.
- Covered batch limits, paired statistic scope, cursor and filter parsing, patch detail toggles, canonical routes, cron routes, and compatibility routes.
- Full validation passed: 11 Jest suites and 60 tests.
- Coverage execution passed; the new `src/lib/api` boundary reached 98.48% statement coverage, 95.12% branch coverage, and 100% function/line coverage.

## Validation

- Web lint passed with zero warnings.
- Web TypeScript typecheck passed.
- Full web Jest suite passed: 11 suites, 60 tests.
- Jest coverage execution passed.
- Next.js 16.1.0 production build passed and generated the expanded read-only route surface.
- Boundary scans found no direct `@mlbb/db` imports under `apps/web/src`, no legacy database-action route imports, and no HTTP mutation handlers.

## Epic completion

- S7.1–S7.5 are complete.
- E8 dependency removal and legacy package cleanup were not started.
