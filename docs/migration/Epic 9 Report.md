# Epic 9 Report

## S9.1 — PostgreSQL integration lifecycle

- Added an isolated `postgres-test` Compose profile using PostgreSQL 16, a tmpfs data directory, and a dedicated `mlbb_test` database on port 5433.
- Added `pnpm test:integration` to remove any prior test service, start the disposable service, generate Prisma, apply all six migrations, run DB and api-client integration suites serially, recreate the schema, and remove the service.
- Guarded the harness URL so it cannot target the runtime database.
- Configured integration Jest projects for native ESM because Prisma 7 generates an ESM TypeScript client.
- Kept integration tests out of normal unit-test discovery.
- Enabled Prisma adapter disposal for externally managed `pg` pools so test and server shutdowns close connections cleanly.

## S9.1 — Database and api-client coverage

- Added deterministic fixtures for heroes, JSONB values, relations, statistics, skills, extra skills, ranks, posts, related heroes, guides, builds, items, emblems, patch releases, and patch changes.
- DB integration coverage verifies migrations, table presence, normalized fixture-name uniqueness, hero filters and stable cursors, detail relations, batch lookup, matchups, counters, emblems, items, statistics, patch reads, patch replacement, transaction rollback, and real unique-conflict translation.
- API-client integration coverage verifies public DTO mapping, JSON normalization, relation buckets, batch missing names, catalog mapping, home/statistics composition, validation errors, conflict translation, data-access translation, and rollback safety.
- The dedicated suites pass repeatedly: 9 DB tests and 4 api-client tests.
- The runner also drops and recreates the public schema and reapplies migrations after the suites, verifying repeatable migration recreation.

## Query-plan review

- Recorded live PostgreSQL 16 plans in `docs/migration/PostgreSQL Query Plan Review.md`.
- Existing indexes cover scoped statistics and transactional patch access paths.
- Hero, emblem, and item list/filter paths currently use sequential scans and sorts at the captured scale.
- No speculative indexes were added; production-scale cardinalities and query statistics are required before revisiting those paths.

## S9.2 — Clean install and full validation

- Frozen pnpm install passed.
- Prisma schema validation and generation passed.
- Root lint passed; four pre-existing UI unused-variable warnings remain non-failing.
- Root typecheck passed; Turbo emitted only its existing no-output warnings for typecheck tasks.
- Root tests passed: 5 boundary tests, 21 DB tests, 54 api-client tests, and 60 web tests.
- DB, api-client, and web coverage commands passed.
- Root production build passed with Prisma generation ordered before the Next.js build and 32 generated pages.

## S9.3 — Preview and traceability

- Production-like Next.js smoke testing passed 17 checks: six representative pages, six canonical read/API flows, all four `/api/own/*` compatibility paths, and unauthorized cron behavior.
- Client static output contains no Prisma, `pg`, or DB runtime matches.
- Traceability review maps the approved phases as follows:
  - E1/E2 Prisma baseline, query modules, and narrow DB package: migration/e1 and migration/e2 commits.
  - E3/E4 DB queries, api-client contracts, services, and patch mutation: Epic 3/4 reports and their commits.
  - E5/E6 web dependency wiring and server rendering: Epic 5/6 reports and commits.
  - E7 route migration and compatibility coverage: Epic 7 report and commit.
  - E8 dependency boundaries and cleanup: Epic 8 report and commit `8d16dc3`.
  - E9 integration, full validation, preview smoke, and traceability: this report and the current changes.
- The `/api/own/*` removal gate remains unchanged; these checks do not authorize removing compatibility routes.

## Epic completion

- S9.1–S9.3 are complete.
- No unimplemented approved E9 requirement was identified.
