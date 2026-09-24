# Execution-Ready Backlog

No code or files were changed. This backlog is derived exclusively from the approved implementation plan.

## 1. Architecture and implementation assumptions carried forward

1. **`@mlbb/api-client` is a server-only, in-process facade**, not an HTTP client.
2. Dependency direction remains:
   ```text
   @mlbb/web → @mlbb/api-client → @mlbb/db → Prisma/PostgreSQL
   ```
3. **`@mlbb/db` owns** Prisma infrastructure, connection lifecycle, schema, migrations, seed tooling, and narrow database query functions.
4. **`@mlbb/api-client` owns** stable application contracts, validation, DTO mapping, JSON normalization, cursor encoding, error translation, and service composition.
5. **Next.js never accesses Prisma or `@mlbb/db` directly after migration.**
6. Public APIs must not expose:
   - Prisma clients or generated model types.
   - `where`, `select`, `include`, or other query objects.
   - Prisma cursor objects.
   - Arbitrary CRUD methods.
7. `@mlbb/api-client` exposes:
   - A server-only runtime entry.
   - A client-safe `@mlbb/api-client/contracts` entry.
8. Services return application DTOs directly. HTTP route handlers remain transport adapters and add HTTP envelopes/status codes.
9. Client components may import contracts but never the server runtime entry.
10. Pagination uses stable ordering, encoded cursors, and unique tie-breakers.
11. Batch hero retrieval must use one database query, not the current N+1 behavior.
12. Prisma/database errors are translated inside `db`; raw errors must not reach callers.
13. No generic repository abstraction is introduced.
14. The only planned named application mutation is transactional patch-snapshot upsert.
15. No mutation HTTP endpoint is introduced until authorization requirements are defined.
16. `/api/own/*` remains as compatibility wrappers until external usage is verified.
17. Existing client-side filtering remains unchanged during the package migration.
18. Existing cron/scheduler behavior is not redesigned as a caching system in this migration.
19. Database-facing DTOs move from duplicated shared types to `api-client/contracts`.
20. Seed operations remain in `@mlbb/db`; they are not exposed through the Next.js app.

---

## 2. Epic list

| Epic | Objective | Scope | Dependencies | Stories | Plan Reference |
|---|---|---|---|---|---|
| **E2. Database query extraction** | Move Prisma-specific work from the legacy action module into narrow `db` query modules. | Internal query contracts/errors, heroes, statistics, emblems, items, patches, tests. | E1 | S2.1–S2.5 | Plan §9 Phase 2; §4–§7; §12 risks 5–6, 10–11 |
| **E3. api-client scaffolding** | Create the server-only package and its stable contract/runtime foundations. | Package metadata, exports, contracts, validation, cursor/error/mapping utilities, test setup. | E1; may proceed alongside E2 after S1.1 | S3.1–S3.3 | Plan §4; §9 Phase 3; §8 |
| **E4. Read-service implementation** | Implement the complete application-level read facade. | Hero, batch, matchup, statistics, home, emblem, item, and patch services. | E2, E3 | S4.1–S4.5 | Plan §5; §9 Phase 4 |
| **E5. Named mutation implementation** | Implement the transactional patch-snapshot mutation without exposing a public route. | Validation, atomic write, conflict translation, tests. | E2.5, E3, E4.5 | S5.1 | Plan §5; §9 Phase 5 |
| **E6. Server-rendering migration** | Replace direct db imports in all server-rendered pages and server entry points. | Web dependency wiring, contract imports, pages, metadata, sitemap, scheduler, request-local memoization. | E4, E5 | S6.1–S6.5 | Plan §9 Phase 6; §12 risks 1, 6 |
| **E7. HTTP route migration** | Make route handlers transport-only adapters over `api-client`. | Validation/error helper, existing routes, new paginated routes, compatibility wrappers, tests. | E6 | S7.1–S7.5 | Plan §6; §9 Phase 7; §12 risks 8–9 |
| **E8. Boundary enforcement and legacy cleanup** | Remove direct database access and obsolete contracts/build wiring. | Dependency cleanup, lint rules, action removal, type cleanup, package exports, deployment build. | E7 | S8.1–S8.4 | Plan §9 Phase 8; §8; §12 risks 1, 7, 12–14 |
| **E9. Full validation and integration verification** | Prove behavior, reproducibility, and package boundaries end to end. | PostgreSQL integration tests, clean install, full quality suite, preview smoke tests. | E8 | S9.1–S9.3 | Plan §9 Phase 9; §11 |

---

# 3. Detailed stories and subtasks

## Epic E2 — Database query extraction

### S2.1 — Define internal database query contracts and errors

**Goal:** Establish plain internal query types and database-owned error categories.

**Why it is needed:** Prisma query inputs/results and errors must not leak into `api-client` or the web app.

**Plan Reference:** Plan §4; §8; §12 risk 8.

**Files/modules affected:**

- `packages/db/src/queries/types.ts`
- `packages/db/src/errors.ts`
- `packages/db/tests/**`
- `packages/db/package.json`


**Acceptance criteria:**

- [ ] Internal query inputs use application field names, not Prisma query objects.
- [ ] Internal result types do not reference generated Prisma model types.
- [ ] Prisma known errors are translated into internal database errors.
- [ ] Error translation does not expose SQL, connection strings, or raw Prisma messages.

**Subtasks:**

1. **Define plain query contracts**
   - **Action:** Add result/input types for heroes, statistics, emblems, items, patches, cursors, and batch results.
   - **Expected files/modules:** `packages/db/src/queries/types.ts`
   - **Depends on:** None
   - **Definition of done:** Query modules can be implemented without exporting Prisma-generated types.

2. **Add database error categories**
   - **Action:** Define internal not-found, conflict, and query-failure errors and map Prisma errors at the db boundary.
   - **Expected files/modules:** `packages/db/src/errors.ts`, `packages/db/src/client.ts`
   - **Depends on:** None
   - **Definition of done:** Callers receive stable internal error categories with safe messages.

3. **Test error translation**
   - **Action:** Cover unique, foreign-key, not-found, and unknown database failures.
   - **Expected files/modules:** `packages/db/tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Raw Prisma errors do not escape db functions.

**Validation/tests:**

- Db error-translation unit tests.
- Typecheck confirming no generated Prisma type is exported.

---

### S2.2 — Extract hero list and detail database queries

**Goal:** Replace the Prisma portions of hero-list and hero-detail actions with narrow db query functions.

**Why it is needed:** The current action module mixes persistence and application mapping while loading hero data without stable limits.

**Plan Reference:** Plan §2; §5; §9 Phase 2; §12 risk 6.

**Files/modules affected:**

- `packages/db/src/queries/heroes.ts`
- `packages/db/src/actions/own-api.actions.ts`
- `packages/db/tests/heroes.test.ts`

**Dependencies:** S2.1.

**Acceptance criteria:**

- [ ] Hero list queries support validated search, role, lane, tier, sort, cursor, and limit inputs.
- [ ] Hero detail uses explicit selected fields instead of broad `include`.
- [ ] Relation queries are explicitly selected and bounded.
- [ ] Stable ordering includes a unique tie-breaker.
- [ ] The legacy action temporarily delegates Prisma work to the new module.

**Subtasks:**

1. **Implement hero-list query**
   - **Action:** Add filtered, sorted, cursor-based hero query functions using explicit `select`.
   - **Expected files/modules:** `packages/db/src/queries/heroes.ts`
   - **Depends on:** S2.1
   - **Definition of done:** The function can serve hero directories and tier pages without returning unrestricted relations.

2. **Implement hero-detail query**
   - **Action:** Add case-insensitive hero lookup with explicit relation selections.
   - **Expected files/modules:** `packages/db/src/queries/heroes.ts`
   - **Depends on:** S2.1
   - **Definition of done:** The result includes only fields required by current hero pages and has deterministic relation ordering.

3. **Route legacy actions through query functions**
   - **Action:** Replace direct Prisma calls in `own-api.actions.ts` with the new db queries while preserving temporary output behavior.
   - **Expected files/modules:** `packages/db/src/actions/own-api.actions.ts`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** The legacy app continues working through a thin mapping wrapper.

**Validation/tests:**

- Verify exact Prisma select/order/cursor arguments.
- Verify missing hero returns null at the query layer.
- Run characterization tests.

---

### S2.3 — Extract hero batch, matchup, and counter database queries

**Goal:** Add efficient one-query batch retrieval and bounded relation queries.

**Why it is needed:** The current batch API performs one full detail query per hero, and counter/matchup data is loaded as one broad relation set.

**Plan Reference:** Plan §5; §7; §12 risk 5.

**Files/modules affected:**

- `packages/db/src/queries/heroes.ts`
- `packages/db/src/actions/own-api.actions.ts`
- `packages/db/tests/heroes.test.ts`

**Dependencies:** S2.2.

**Acceptance criteria:**

- [ ] Batch lookup uses one `findMany` for all normalized requested names.
- [ ] Batch result includes found records and missing names.
- [ ] Batch input is capped and deduplicated before the query.
- [ ] Matchup queries filter by relation type and support stable score/name ordering.
- [ ] Counter options do not load all relations unnecessarily.

**Subtasks:**

1. **Implement one-query batch retrieval**
   - **Action:** Query all requested hero names together and normalize results by name.
   - **Expected files/modules:** `packages/db/src/queries/heroes.ts`
   - **Depends on:** S2.2
   - **Definition of done:** A 50-name batch executes one hero query, not 50.

2. **Implement matchup queries**
   - **Action:** Add relation-type-filtered, paginated matchup queries with explicit selected fields.
   - **Expected files/modules:** `packages/db/src/queries/heroes.ts`
   - **Depends on:** S2.2
   - **Definition of done:** Counters, weak-against, and synergy records are returned as separate typed results.

3. **Update legacy action delegation**
   - **Action:** Make batch/counter action wrappers consume the new db queries.
   - **Expected files/modules:** `packages/db/src/actions/own-api.actions.ts`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Existing callers work without direct N+1 access.

**Validation/tests:**

- Assert one Prisma call for a 50-name batch.
- Assert missing-name handling.
- Assert relation-type filters and stable ordering.

---

### S2.4 — Extract statistics, emblem, and item query modules

**Goal:** Add narrow query functions for the remaining catalog data required by the planned read API.

**Why it is needed:** `api-client` needs explicit statistic scopes, paginated emblems, and item reads without importing Prisma.

**Plan Reference:** Plan §5; §7; §9 Phase 2.

**Files/modules affected:**

- `packages/db/src/queries/statistics.ts`
- `packages/db/src/queries/emblems.ts`
- `packages/db/src/queries/items.ts`
- `packages/db/tests/**`

**Dependencies:** S2.1.

**Acceptance criteria:**

- [ ] Statistic queries support explicit hero, rank, timeframe, and pagination inputs.
- [ ] Emblem queries support deterministic name/id ordering and bounded results.
- [ ] Item queries support category/search inputs and deterministic id ordering.
- [ ] JSON columns are selected but not interpreted by `db`.

**Subtasks:**

1. **Implement statistic queries**
   - **Action:** Add latest-for-hero and paginated statistic query functions.
   - **Expected files/modules:** `packages/db/src/queries/statistics.ts`
   - **Depends on:** S2.1
   - **Definition of done:** Callers must supply statistic scope and receive stable ordering.

2. **Implement emblem queries**
   - **Action:** Add list/detail queries with name/id ordering and limits.
   - **Expected files/modules:** `packages/db/src/queries/emblems.ts`
   - **Depends on:** S2.1
   - **Definition of done:** Emblem records are returned in bounded plain persistence types.

3. **Implement item queries**
   - **Action:** Add list/detail item queries.
   - **Expected files/modules:** `packages/db/src/queries/items.ts`
   - **Depends on:** S2.1
   - **Definition of done:** Item reads support the home placeholder and future item consumers.

4. **Add query unit tests**
   - **Action:** Verify select, filter, order, cursor, and limit behavior.
   - **Expected files/modules:** `packages/db/tests/**`
   - **Depends on:** Subtasks 1–3
   - **Definition of done:** Each module has focused query-shape tests.

**Validation/tests:**

- Statistics scope tests.
- Emblem/item ordering and pagination tests.

---

### S2.5 — Extract patch read and upsert queries

**Goal:** Centralize patch-release, patch-change, and transactional patch upsert database operations.

**Why it is needed:** Patch reads are unbounded today, and the named mutation needs a reusable atomic database operation.

**Plan Reference:** Plan §5; §9 Phases 2 and 5; §12 risk 6.

**Files/modules affected:**

- `packages/db/src/queries/patches.ts`
- `packages/db/prisma/seed.ts`
- `packages/db/tests/patches.test.ts`

**Dependencies:** S2.1.

**Acceptance criteria:**

- [ ] Latest release, release-by-label, and change-list queries are separate operations.
- [ ] Summary queries do not load all patch changes by default.
- [ ] Change lists use stable created-at/id ordering and pagination.
- [ ] Snapshot upsert runs in one transaction.
- [ ] Replaced/deletion behavior is explicit and never implicit.

**Subtasks:**

1. **Implement patch read queries**
   - **Action:** Add latest, by-label, and paginated change queries with optional related changes.
   - **Expected files/modules:** `packages/db/src/queries/patches.ts`
   - **Depends on:** S2.1
   - **Definition of done:** Route/service callers can request summary or detail without over-fetching.

2. **Implement transactional upsert query**
   - **Action:** Upsert a release and its changes atomically, with explicit replacement semantics.
   - **Expected files/modules:** `packages/db/src/queries/patches.ts`
   - **Depends on:** S2.1
   - **Definition of done:** A failed change write rolls back the release/change transaction.

3. **Reuse upsert behavior from seed tooling**
   - **Action:** Replace duplicated patch upsert query logic in the seed where practical.
   - **Expected files/modules:** `packages/db/prisma/seed.ts`, `packages/db/src/queries/patches.ts`
   - **Depends on:** Subtask 2
   - **Definition of done:** Seed and application mutation use the same persistence behavior.

4. **Add patch query tests**
   - **Action:** Cover summary/detail selection, pagination, conflict, and rollback.
   - **Expected files/modules:** `packages/db/tests/patches.test.ts`
   - **Depends on:** Subtasks 1–3
   - **Definition of done:** Patch read and write behavior is covered independently of API mapping.

**Validation/tests:**

- Patch query unit tests.
- Transaction rollback and unique-conflict tests.

---

## Epic E3 — api-client scaffolding

### S3.1 — Scaffold `@mlbb/api-client` and its server-only boundary

**Goal:** Create the package with only the approved exports and dependencies.

**Why it is needed:** The runtime facade must be server-only while contracts remain client-safe.

**Plan Reference:** Plan §4; §8; §9 Phase 3.

**Files/modules affected:**

- `packages/api-client/package.json`
- `packages/api-client/tsconfig.json`
- `packages/api-client/eslint.config.mjs`
- `packages/api-client/src/index.ts`
- `packages/api-client/src/contracts/index.ts`
- `pnpm-lock.yaml`

**Dependencies:** S1.1. May proceed alongside E2 after the db baseline is stable.

**Acceptance criteria:**

- [ ] Package name is `@mlbb/api-client`.
- [ ] Runtime entry imports `server-only`.
- [ ] Contracts entry does not import `server-only`, Next, React, Prisma, or db runtime code.
- [ ] Only `.` and `./contracts` are public exports.
- [ ] Runtime dependencies are limited to `@mlbb/db`, `server-only`, and `zod`.
- [ ] No generic service subpath is exported.

**Subtasks:**

1. **Create package metadata and configuration**
   - **Action:** Add package manifest, TypeScript config, and ESLint config following existing JIT package conventions.
   - **Expected files/modules:** `packages/api-client/package.json`, `packages/api-client/tsconfig.json`, `packages/api-client/eslint.config.mjs`
   - **Depends on:** None
   - **Definition of done:** The package typechecks independently and is included by the existing workspace glob.

2. **Create public export boundaries**
   - **Action:** Add the server-only runtime entry and client-safe contracts entry.
   - **Expected files/modules:** `packages/api-client/src/index.ts`, `packages/api-client/src/contracts/index.ts`
   - **Depends on:** Subtask 1
   - **Definition of done:** Server and client import boundaries are structurally enforced.

3. **Install and lock workspace dependencies**
   - **Action:** Add approved runtime and dev dependencies and update the lockfile.
   - **Expected files/modules:** `packages/api-client/package.json`, `pnpm-lock.yaml`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** pnpm installs the package without undeclared dependency warnings.

**Validation/tests:**

- Package typecheck.
- Verify a client import of the runtime entry fails at build/bundle time.
- Verify contracts can be imported without server-only resolution.

---

### S3.2 — Define stable application contracts and validation schemas

**Goal:** Create canonical, Prisma-free DTOs and input schemas.

**Why it is needed:** The current shared types overlap and one stale type resembles a Prisma model.

**Plan Reference:** Plan §8; §9 Phase 3; §12 risks 12–14.

**Files/modules affected:**

- `packages/api-client/src/contracts/common.ts`
- `packages/api-client/src/contracts/heroes.ts`
- `packages/api-client/src/contracts/statistics.ts`
- `packages/api-client/src/contracts/home.ts`
- `packages/api-client/src/contracts/emblems.ts`
- `packages/api-client/src/contracts/items.ts`
- `packages/api-client/src/contracts/patches.ts`
- `packages/api-client/src/contracts/index.ts`

**Dependencies:** S3.1.

**Acceptance criteria:**

- [ ] Contracts contain no Prisma imports or generated types.
- [ ] Existing application field names are preserved during migration.
- [ ] Date fields are represented consistently as ISO strings.
- [ ] Hero batch maximum is 50.
- [ ] List limits are bounded with documented defaults/maxima.
- [ ] Sort, role, lane, tier, and relation-type values are allowlisted.
- [ ] Mutation inputs are strict and distinct from tolerant read schemas.

**Subtasks:**

1. **Define common and hero contracts**
   - **Action:** Add `Page<T>`, list inputs, DTOs, batch result, and matchup types.
   - **Expected files/modules:** `packages/api-client/src/contracts/common.ts`, `packages/api-client/src/contracts/heroes.ts`
   - **Depends on:** S3.1
   - **Definition of done:** All current hero-facing DTO requirements have canonical types.

2. **Define statistics/home/catalog contracts**
   - **Action:** Add statistic scopes, home summary, emblem, and item DTOs/inputs.
   - **Expected files/modules:** `packages/api-client/src/contracts/statistics.ts`, `home.ts`, `emblems.ts`, `items.ts`
   - **Depends on:** S3.1
   - **Definition of done:** Services can return these DTOs without `success/message/data` envelopes.

3. **Define patch contracts**
   - **Action:** Add patch summary/detail/change and strict snapshot-upsert contracts.
   - **Expected files/modules:** `packages/api-client/src/contracts/patches.ts`
   - **Depends on:** S3.1
   - **Definition of done:** Read and mutation inputs are separately typed.

4. **Export contract schemas**
   - **Action:** Re-export client-safe DTOs and Zod schemas from the contracts entry.
   - **Expected files/modules:** `packages/api-client/src/contracts/index.ts`
   - **Depends on:** Subtasks 1–3
   - **Definition of done:** Web code has one canonical contracts import path.

**Validation/tests:**

- Contract type tests.
- Zod tests for valid/invalid limits, sorts, filters, names, and mutation inputs.

---

### S3.3 — Add cursor, error, JSON mapping, and test infrastructure

**Goal:** Implement shared runtime primitives and package test/Turbo wiring.

**Why it is needed:** Services need one cursor format, one error model, tolerant read mapping, strict write validation, and a Node test environment.

**Plan Reference:** Plan §7–§8; §9 Phase 3; §11.

**Files/modules affected:**

- `packages/api-client/src/internal/cursor.ts`
- `packages/api-client/src/internal/errors.ts`
- `packages/api-client/src/internal/mappers/**`
- `packages/api-client/jest.config.cjs`
- `packages/api-client/turbo.json`
- `packages/api-client/package.json`
- `packages/api-client/tests/**`

**Dependencies:** S3.2.

**Acceptance criteria:**

- [ ] Cursor encoding is opaque, URL-safe, validated, and free of Prisma objects.
- [ ] Public API errors are independent of db/Prisma errors.
- [ ] Malformed persisted JSON is normalized safely for reads.
- [ ] JSON write validation is strict.
- [ ] API-client tests run in a Node environment.
- [ ] API-client tests depend on db build without requiring an emitted API-client build.

**Subtasks:**

1. **Implement cursor codec**
   - **Action:** Encode/decode stable pagination positions and reject malformed/oversized cursors.
   - **Expected files/modules:** `packages/api-client/src/internal/cursor.ts`
   - **Depends on:** S3.2
   - **Definition of done:** Cursor values are opaque and deterministic.

2. **Implement public error model**
   - **Action:** Add validation, not-found, conflict, and data-access errors.
   - **Expected files/modules:** `packages/api-client/src/internal/errors.ts`
   - **Depends on:** S3.2
   - **Definition of done:** Services can translate internal db errors without importing Prisma.

3. **Implement tolerant read mappers**
   - **Action:** Centralize JSON-array, emblem-attribute, patch, date, and hero DTO mapping.
   - **Expected files/modules:** `packages/api-client/src/internal/mappers/**`
   - **Depends on:** S3.2
   - **Definition of done:** Legacy malformed read data produces safe deterministic defaults.

4. **Configure Jest and Turbo**
   - **Action:** Add test scripts, Node environment, db module mocks, and package-specific Turbo dependencies.
   - **Expected files/modules:** `packages/api-client/package.json`, `jest.config.cjs`, `turbo.json`
   - **Depends on:** Subtasks 1–3
   - **Definition of done:** `pnpm --filter @mlbb/api-client test` runs reliably.

**Validation/tests:**

- Cursor round-trip and invalid-cursor tests.
- Error translation tests.
- DTO/JSON normalization tests.

---

## Epic E4 — Read-service implementation

### S4.1 — Implement hero list, detail, and page-data services

**Goal:** Provide the public hero read API over the extracted db queries.

**Why it is needed:** Pages and routes need stable hero services instead of legacy response envelopes.

**Plan Reference:** Plan §5; §9 Phase 4.

**Files/modules affected:**

- `packages/api-client/src/services/heroes.ts`
- `packages/api-client/src/index.ts`
- `packages/api-client/tests/heroes.test.ts`

**Dependencies:** S2.2 and S3.3.

**Acceptance criteria:**

- [ ] `heroesApi.list` validates input and returns `Page<HeroSummaryDto>`.
- [ ] `heroesApi.getByName` returns a canonical detail DTO or null.
- [ ] Hero page data can be composed without exposing db records.
- [ ] No service parameter accepts Prisma query objects.
- [ ] Stable ordering and cursor metadata are preserved.

**Subtasks:**

1. **Implement list and detail services**
   - **Action:** Validate inputs, call db queries, map records, and return page metadata.
   - **Expected files/modules:** `packages/api-client/src/services/heroes.ts`
   - **Depends on:** S2.2, S3.3
   - **Definition of done:** Hero list/detail contracts are fully implemented.

2. **Implement hero page composition**
   - **Action:** Compose the hero detail and related read contracts needed by the detail page.
   - **Expected files/modules:** `packages/api-client/src/services/heroes.ts`
   - **Depends on:** S4.5 patch service availability
   - **Definition of done:** `heroesApi.getPageData` returns one application-level page DTO.

3. **Export hero services**
   - **Action:** Expose the `heroesApi` namespace from the server-only entry.
   - **Expected files/modules:** `packages/api-client/src/index.ts`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** The runtime entry exposes only the public hero methods.

**Validation/tests:**

- Input validation, DTO mapping, not-found, cursor, and stable-order tests.

---

### S4.2 — Implement batch, counter-option, and matchup services

**Goal:** Expose efficient batch and matchup operations.

**Why it is needed:** These operations must retain the one-query and explicit-filter guarantees established in `db`.

**Plan Reference:** Plan §5; §7; §12 risk 5.

**Files/modules affected:**

- `packages/api-client/src/services/heroes.ts`
- `packages/api-client/tests/heroes.test.ts`

**Dependencies:** S2.3 and S4.1.

**Acceptance criteria:**

- [ ] Batch size and name validation are enforced.
- [ ] Batch calls one db batch query.
- [ ] Missing heroes are returned explicitly.
- [ ] Counter options and matchups are separate services.
- [ ] Matchup relation type and ordering are allowlisted.

**Subtasks:**

1. **Implement batch service**
   - **Action:** Normalize/deduplicate names and call the one-query db operation.
   - **Expected files/modules:** `packages/api-client/src/services/heroes.ts`
   - **Depends on:** S2.3
   - **Definition of done:** The service never loops over `getByName`.

2. **Implement counter/matchup services**
   - **Action:** Map counter options and paginated matchup records.
   - **Expected files/modules:** `packages/api-client/src/services/heroes.ts`
   - **Depends on:** S2.3
   - **Definition of done:** Existing `counters` semantics are preserved while db queries remain type-filtered.

3. **Add service tests**
   - **Action:** Test one-call batching, missing names, limits, relation filters, and cursors.
   - **Expected files/modules:** `packages/api-client/tests/heroes.test.ts`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** N+1 regression is explicitly prevented by a failing-on-regression test.

**Validation/tests:**

- API-client batch and matchup unit tests.
- Assert one db batch-query invocation.

---

### S4.3 — Implement statistic and home-summary services

**Goal:** Expose explicit statistic scopes and a truthful home summary.

**Why it is needed:** The current home method reuses score-ranked heroes as zero-valued pick/win leaders.

**Plan Reference:** Plan §5; §7; §12 risk 15.

**Files/modules affected:**

- `packages/api-client/src/services/statistics.ts`
- `packages/api-client/src/services/home.ts`
- `packages/api-client/src/index.ts`
- `packages/api-client/tests/home.test.ts`

**Dependencies:** S2.4 and S3.3.

**Acceptance criteria:**

- [ ] Statistic list/latest methods require explicit rank/timeframe scope.
- [ ] Home summary never invents pick-rate or win-rate values.
- [ ] When no statistic scope is supplied, leaderboard sections are empty rather than synthetic.
- [ ] Home queries are bounded and do not create unbounded concurrency.
- [ ] `HomeSummaryDto` is returned directly without a success envelope.

**Subtasks:**

1. **Implement statistic services**
   - **Action:** Validate scope, call db queries, and map dated statistic DTOs.
   - **Expected files/modules:** `packages/api-client/src/services/statistics.ts`
   - **Depends on:** S2.4
   - **Definition of done:** Clients cannot accidentally aggregate unrelated rank/timeframe history.

2. **Implement home summary**
   - **Action:** Compose top-tier heroes, scoped statistics, optional items, and latest patch summary.
   - **Expected files/modules:** `packages/api-client/src/services/home.ts`
   - **Depends on:** Subtask 1, S4.5
   - **Definition of done:** Existing UI fields are populated truthfully.

3. **Export and test services**
   - **Action:** Expose `statisticsApi` and `homeApi` and test scoped/unscoped behavior.
   - **Expected files/modules:** `src/index.ts`, `tests/home.test.ts`
   - **Depends on:** Subtask 2
   - **Definition of done:** Public read facade includes both services.

**Validation/tests:**

- Explicit scope tests.
- No-scope empty leaderboard test.
- Query-count and DTO tests.

---

### S4.4 — Implement emblem and item services

**Goal:** Expose paginated catalog reads for emblems and items.

**Why it is needed:** The plan includes both catalog domains, and the current home contract already has an item placeholder.

**Plan Reference:** Plan §5; §9 Phase 4.

**Files/modules affected:**

- `packages/api-client/src/services/emblems.ts`
- `packages/api-client/src/services/items.ts`
- `packages/api-client/src/index.ts`
- `packages/api-client/tests/**`

**Dependencies:** S2.4 and S3.3.

**Acceptance criteria:**

- [ ] Emblem and item list methods return paginated DTOs.
- [ ] Detail methods return DTO or null.
- [ ] Emblem JSON attributes are normalized through shared mappers.
- [ ] Search/filter/sort inputs are allowlisted.
- [ ] No arbitrary Prisma JSON query reaches callers.

**Subtasks:**

1. **Implement emblem services**
   - **Action:** Map paginated emblem records and normalized attributes.
   - **Expected files/modules:** `src/services/emblems.ts`
   - **Depends on:** S2.4, S3.3
   - **Definition of done:** Emblem list/detail APIs satisfy the contracts.

2. **Implement item services**
   - **Action:** Map item list/detail records with validated filters.
   - **Expected files/modules:** `src/services/items.ts`
   - **Depends on:** S2.4, S3.3
   - **Definition of done:** Item APIs are ready for current/future consumers.

3. **Export and test catalog services**
   - **Action:** Add namespaces and unit tests.
   - **Expected files/modules:** `src/index.ts`, `tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Public read facade includes both services.

**Validation/tests:**

- Pagination, search, sorting, detail, and JSON normalization tests.

---

### S4.5 — Implement patch read services and complete the read facade

**Goal:** Expose patch reads and finalize the runtime API surface.

**Why it is needed:** Pages and routes need patch labels/details without raw Prisma records.

**Plan Reference:** Plan §5; §9 Phase 4.

**Files/modules affected:**

- `packages/api-client/src/services/patches.ts`
- `packages/api-client/src/services/heroes.ts`
- `packages/api-client/src/index.ts`
- `packages/api-client/tests/patches.test.ts`

**Dependencies:** S2.5 and S3.3.

**Acceptance criteria:**

- [ ] Latest, by-label, and change-list services are implemented.
- [ ] Summary reads omit patch changes unless requested.
- [ ] `includeChanges` is validated and boolean.
- [ ] Hero page composition can use patch services.
- [ ] The server runtime exports all planned read namespaces and no internal helpers.

**Subtasks:**

1. **Implement patch read services**
   - **Action:** Validate label/change filters and map release/change DTOs.
   - **Expected files/modules:** `src/services/patches.ts`
   - **Depends on:** S2.5
   - **Definition of done:** Patch read contracts are satisfied.

2. **Complete page composition**
   - **Action:** Connect patch reads to `heroesApi.getPageData`.
   - **Expected files/modules:** `src/services/heroes.ts`, `src/services/patches.ts`
   - **Depends on:** Subtask 1
   - **Definition of done:** Hero detail page data can be obtained through one service call.

3. **Finalize the read facade**
   - **Action:** Export all read namespaces and verify no internal module is public.
   - **Expected files/modules:** `src/index.ts`
   - **Depends on:** S4.1–S4.5
   - **Definition of done:** All planned read APIs are available through the server-only entry.

**Validation/tests:**

- Patch summary/detail/change pagination tests.
- Public export test proving no Prisma/db types leak.

---

## Epic E5 — Named mutation implementation

### S5.1 — Implement transactional patch-snapshot mutation

**Goal:** Provide one named mutation service for validated patch snapshot writes.

**Why it is needed:** Patch data currently uses ad hoc seed upserts, and the plan requires mutation support without arbitrary CRUD.

**Plan Reference:** Plan §5; §8; §9 Phase 5.

**Files/modules affected:**

- `packages/api-client/src/services/patches.ts`
- `packages/api-client/src/index.ts`
- `packages/api-client/tests/patches.test.ts`
- `packages/db/src/queries/patches.ts`

**Dependencies:** S2.5, S3.3, and S4.5.

**Acceptance criteria:**

- [ ] Input is fully validated before the transaction starts.
- [ ] Release and changes are written atomically.
- [ ] Replacement/deletion of omitted changes requires an explicit option.
- [ ] Unique conflicts become `ConflictError`.
- [ ] No HTTP route or client component imports the mutation.
- [ ] No generic create/update/delete method is exposed.

**Subtasks:**

1. **Implement mutation service**
   - **Action:** Validate the snapshot and invoke the transactional db query.
   - **Expected files/modules:** `src/services/patches.ts`
   - **Depends on:** S2.5, S3.3
   - **Definition of done:** Successful writes return the canonical patch DTO.

2. **Expose the named mutation**
   - **Action:** Export only `patchesApi.upsertSnapshot` from the server runtime.
   - **Expected files/modules:** `src/index.ts`
   - **Depends on:** Subtask 1
   - **Definition of done:** Consumers cannot perform arbitrary database writes.

3. **Add mutation tests**
   - **Action:** Test validation, transaction invocation, rollback, conflict translation, and replacement semantics.
   - **Expected files/modules:** `tests/patches.test.ts`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** The mutation behavior and non-public-route boundary are proven.

**Validation/tests:**

- API-client mutation unit tests.
- Db transaction integration tests in E9.
- Boundary check confirming no mutation route exists.

---

## Epic E6 — Server-rendering migration

### S6.1 — Wire web to api-client contracts and runtime dependency

**Goal:** Add `api-client` to the web package and move all database-facing DTO imports to its contracts entry.

**Why it is needed:** Pages and client components need a common contract path before runtime migration.

**Plan Reference:** Plan §8; §9 Phase 6.

**Files/modules affected:**

- `apps/web/package.json`
- `apps/web/next.config.ts`
- `apps/web/src/components/**`
- `apps/web/src/app/**`
- `pnpm-lock.yaml`

**Dependencies:** S4.5.

**Acceptance criteria:**

- [ ] Web declares `@mlbb/api-client` as a workspace dependency.
- [ ] Client components import only `@mlbb/api-client/contracts`.
- [ ] No client component imports the server runtime entry.
- [ ] Existing client-side filtering behavior is unchanged.
- [ ] `@mlbb/db` remains temporarily only until server imports are migrated.

**Subtasks:**

1. **Add web dependency and transpilation**
   - **Action:** Add the workspace dependency and required transpile-package entry.
   - **Expected files/modules:** `apps/web/package.json`, `apps/web/next.config.ts`, `pnpm-lock.yaml`
   - **Depends on:** S3.1
   - **Definition of done:** Web can import the JIT api-client source and generated db query modules.

2. **Move DTO imports**
   - **Action:** Replace database-facing shared type imports with contract imports.
   - **Expected files/modules:** `apps/web/src/app/**`, `apps/web/src/components/**`
   - **Depends on:** S3.2
   - **Definition of done:** One canonical contract entry is used throughout web.

3. **Verify client/server separation**
   - **Action:** Search client modules for runtime api-client imports.
   - **Expected files/modules:** `apps/web/src/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** No `"use client"` module imports the server runtime.

**Validation/tests:**

- Web typecheck.
- Next build-time server-only import verification.

---

### S6.2 — Migrate home and hero-tier server rendering

**Goal:** Replace direct db action calls in home and tier pages/layouts.

**Why it is needed:** These are the primary SSR entry points and currently duplicate database calls across page/layout boundaries.

**Plan Reference:** Plan §9 Phase 6; §12 risk 15.

**Files/modules affected:**

- `apps/web/src/app/page.tsx`
- `apps/web/src/app/(public)/hero-tier/page.tsx`
- `apps/web/src/app/(public)/hero-tier/layout.tsx`
- App-local request memoization helper

**Dependencies:** S4.3 and S6.1.

**Acceptance criteria:**

- [ ] Home uses `homeApi` rather than legacy home/patch actions.
- [ ] Tier page and layout use `heroesApi` through api-client.
- [ ] Tier data and patch label use canonical DTOs.
- [ ] Existing empty/error states remain available.
- [ ] Duplicate per-request reads use app-local memoization without introducing a new cross-request cache.

**Subtasks:**

1. **Migrate home page**
   - **Action:** Replace direct db imports and envelope access with `homeApi.getSummary`.
   - **Expected files/modules:** `apps/web/src/app/page.tsx`
   - **Depends on:** S4.3, S6.1
   - **Definition of done:** Home renders the same sections using only api-client.

2. **Migrate tier page and layout**
   - **Action:** Replace tier action calls and patch calls with service calls.
   - **Expected files/modules:** `hero-tier/page.tsx`, `hero-tier/layout.tsx`
   - **Depends on:** S4.1, S4.5, S6.1
   - **Definition of done:** Page and structured-data layout use canonical DTOs.

3. **Add request-local deduplication**
   - **Action:** Wrap repeated service calls at the Next app boundary.
   - **Expected files/modules:** App-local data/helper module under `apps/web/src`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Page/layout render without duplicate same-request database work.

4. **Add page-state tests**
   - **Action:** Cover success, no-statistic-scope, and failure states.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtasks 1–3
   - **Definition of done:** Existing resilience behavior remains covered.

**Validation/tests:**

- Focused page tests using mocked api-client.
- Web typecheck.

---

### S6.3 — Migrate hero directory and hero-detail rendering

**Goal:** Move hero list and detail pages to the hero service API.

**Why it is needed:** These pages contain most current db functionality and the case-insensitive URL issue.

**Plan Reference:** Plan §9 Phase 6; §12 risk 4.

**Files/modules affected:**

- `apps/web/src/app/(public)/heroes/page.tsx`
- `apps/web/src/app/(public)/heroes/[hero_name]/page.tsx`
- Hero directory/detail components
- App-local request memoization helper

**Dependencies:** S4.1, S4.2, and S6.1.

**Acceptance criteria:**

- [ ] Hero directory uses `heroesApi.list`.
- [ ] Detail metadata and page use `heroesApi.getPageData`.
- [ ] Case-insensitive hero URLs no longer produce false not-found results.
- [ ] Missing heroes call the app’s not-found behavior.
- [ ] Current in-memory filtering UI remains intact.
- [ ] Request-local metadata/page reads are deduplicated.

**Subtasks:**

1. **Migrate hero directory**
   - **Action:** Replace tier action imports with the paginated hero list service.
   - **Expected files/modules:** `heroes/page.tsx`
   - **Depends on:** S4.1, S6.1
   - **Definition of done:** The page receives canonical summary DTOs.

2. **Migrate hero detail and metadata**
   - **Action:** Use one page-data service for both `generateMetadata` and the page.
   - **Expected files/modules:** `heroes/[hero_name]/page.tsx`
   - **Depends on:** S4.1, S4.5, S6.1
   - **Definition of done:** Hero name casing cannot cause a valid record to be treated as missing.

3. **Add request-local deduplication and state tests**
   - **Action:** Deduplicate service calls and test success, missing, and database-failure states.
   - **Expected files/modules:** App-local helper, `apps/web/tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Metadata/page receive the same request-local result.

**Validation/tests:**

- Page tests for case-insensitive and missing names.
- Error-state tests.
- Web typecheck.

---

### S6.4 — Migrate counter-pick and emblem rendering

**Goal:** Replace direct db imports in the two catalog pages.

**Why it is needed:** Both pages currently receive complete datasets for client-side filtering.

**Plan Reference:** Plan §9 Phase 6.

**Files/modules affected:**

- `apps/web/src/app/(public)/counter-pick/page.tsx`
- `apps/web/src/app/(public)/emblem/page.tsx`
- Counter and emblem client components

**Dependencies:** S4.2, S4.4, and S6.1.

**Acceptance criteria:**

- [ ] Counter-pick data comes from hero counter/matchup services.
- [ ] Emblems come from `emblemsApi`.
- [ ] Existing search/filter behavior is unchanged.
- [ ] Existing error and empty states remain.

**Subtasks:**

1. **Migrate counter-pick page**
   - **Action:** Replace the legacy counter action with api-client services.
   - **Expected files/modules:** `counter-pick/page.tsx`
   - **Depends on:** S4.2, S6.1
   - **Definition of done:** Counter options and matchup DTOs render through existing UI.

2. **Migrate emblem page**
   - **Action:** Replace the legacy emblem action with `emblemsApi`.
   - **Expected files/modules:** `emblem/page.tsx`
   - **Depends on:** S4.4, S6.1
   - **Definition of done:** Emblem attributes use canonical normalized DTOs.

3. **Add page-state tests**
   - **Action:** Test success, empty, and database-failure states.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Existing resilience behavior remains covered.

**Validation/tests:**

- Focused page tests with mocked api-client.
- Web typecheck.

---

### S6.5 — Migrate sitemap and scheduler server entry points

**Goal:** Remove the final non-route direct db imports without introducing a new cache system.

**Why it is needed:** Sitemap and scheduler are server entry points that still import db actions.

**Plan Reference:** Plan §9 Phase 6; §12 risk 11.

**Files/modules affected:**

- `apps/web/src/app/sitemap.ts`
- `apps/web/src/lib/scheduler.ts`
- `apps/web/tests/**`

**Dependencies:** S4.1, S4.3, S4.5, and S6.1.

**Acceptance criteria:**

- [ ] Sitemap enumerates hero URLs through paginated hero-list services.
- [ ] Scheduler uses api-client read services only.
- [ ] Neither entry point imports `@mlbb/db`.
- [ ] No new Redis/cache dependency or cross-request cache is introduced.
- [ ] Existing scheduler/cron semantics are not represented as actual cache invalidation.

**Subtasks:**

1. **Migrate sitemap**
   - **Action:** Retrieve hero summaries through the public list service and preserve existing static/blog entries.
   - **Expected files/modules:** `apps/web/src/app/sitemap.ts`
   - **Depends on:** S4.1, S6.1
   - **Definition of done:** Sitemap remains complete across cursor pages.

2. **Migrate scheduler**
   - **Action:** Replace db action imports with `homeApi` and hero services.
   - **Expected files/modules:** `apps/web/src/lib/scheduler.ts`
   - **Depends on:** S4.3, S6.1
   - **Definition of done:** Scheduler has no direct database dependency and no new cache behavior.

3. **Add focused tests**
   - **Action:** Test multi-page sitemap retrieval and scheduler service calls.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Both server entry points are covered and db-free.

**Validation/tests:**

- Sitemap pagination test.
- Scheduler mock test.
- Web typecheck.

---

## Epic E7 — HTTP route migration

### S7.1 — Add shared route validation and error mapping

**Goal:** Centralize request parsing, status mapping, and safe error responses.

**Why it is needed:** Current routes duplicate parsing and return raw error messages.

**Plan Reference:** Plan §6; §8; §12 risk 8.

**Files/modules affected:**

- `apps/web/src/lib/api/**`
- `apps/web/tests/**`
- `apps/web/src/app/api/**`

**Dependencies:** S3.2.

**Acceptance criteria:**

- [ ] Query/path parameters are parsed with shared contract schemas.
- [ ] Validation, not-found, conflict, and unexpected failures map to `400`, `404`, `409`, and `500`.
- [ ] Unexpected responses do not expose raw database errors.
- [ ] Route envelopes are standardized.

**Subtasks:**

1. **Create route parsing helpers**
   - **Action:** Convert `URLSearchParams` and path values into validated contract inputs.
   - **Expected files/modules:** `apps/web/src/lib/api/**`
   - **Depends on:** S3.2
   - **Definition of done:** Routes do not implement independent validation rules.

2. **Create route error mapper**
   - **Action:** Map api-client errors to safe JSON problem responses.
   - **Expected files/modules:** `apps/web/src/lib/api/**`
   - **Depends on:** S3.3
   - **Definition of done:** All routes share status and error behavior.

3. **Test the helper**
   - **Action:** Cover every supported error category and malformed input.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Raw messages are proven absent from generic responses.

**Validation/tests:**

- Helper unit tests for all status mappings.

---

### S7.2 — Migrate existing canonical and cron routes

**Goal:** Make existing `/api/mlbb/*` and cron handlers call api-client instead of db.

**Why it is needed:** These routes are existing application endpoints and should become transport-only adapters.

**Plan Reference:** Plan §6; §9 Phase 7.

**Files/modules affected:**

- `apps/web/src/app/api/mlbb/home/route.ts`
- `apps/web/src/app/api/mlbb/tier/route.ts`
- `apps/web/src/app/api/mlbb/heroes/[hero]/route.ts`
- `apps/web/src/app/api/mlbb/heroes-batch/route.ts`
- `apps/web/src/app/api/cron/**`

**Dependencies:** S6.5 and S7.1.

**Acceptance criteria:**

- [ ] Existing routes import only api-client, never db.
- [ ] Hero-not-found returns `404`, not `500`.
- [ ] Batch size is capped at 50.
- [ ] Cron routes retain current read behavior and do not claim cache refresh.
- [ ] No raw database message is returned.

**Subtasks:**

1. **Migrate canonical read routes**
   - **Action:** Replace db action imports with the corresponding services and shared route helpers.
   - **Expected files/modules:** `/api/mlbb/**`
   - **Depends on:** S4, S7.1
   - **Definition of done:** Existing endpoint behavior is preserved with corrected status/error handling.

2. **Migrate cron route imports**
   - **Action:** Route scheduler/cron reads through api-client without adding cache invalidation.
   - **Expected files/modules:** `/api/cron/**`
   - **Depends on:** S4, S6.5, S7.1
   - **Definition of done:** Cron routes have no direct db dependency.

3. **Update focused route tests**
   - **Action:** Mock api-client and cover success/not-found/failure behavior.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** Existing endpoint behavior is verified through the new boundary.

**Validation/tests:**

- Route tests for home, tier, hero, batch, and cron handlers.
- Web typecheck.

**Risk/notes:** The current “any Bearer header” cron authorization behavior is not redefined by this migration. It remains separate security work; do not silently expand this story.

---

### S7.3 — Add paginated and domain route endpoints

**Goal:** Expose the planned public read services through HTTP.

**Why it is needed:** Paginated hero, matchup, emblem, item, and patch APIs are part of the approved API surface.

**Plan Reference:** Plan §6.

**Files/modules affected:**

- `apps/web/src/app/api/mlbb/heroes/route.ts`
- `apps/web/src/app/api/mlbb/heroes/[hero]/matchups/route.ts`
- `apps/web/src/app/api/mlbb/counter-picks/route.ts`
- `apps/web/src/app/api/mlbb/emblems/route.ts`
- `apps/web/src/app/api/mlbb/items/route.ts`
- `apps/web/src/app/api/mlbb/patches/**`

**Dependencies:** S4.5 and S7.1.

**Acceptance criteria:**

- [ ] List endpoints expose cursor/limit and allowlisted filters.
- [ ] Matchup routes validate relation type and ordering.
- [ ] Patch summary routes do not include changes unless requested.
- [ ] Read endpoints preserve current public access behavior.
- [ ] No mutation endpoint is created.

**Subtasks:**

1. **Add list/detail route handlers**
   - **Action:** Create route adapters for heroes, matchups, counter options, emblems, items, and patches.
   - **Expected files/modules:** `/api/mlbb/**`
   - **Depends on:** S4, S7.1
   - **Definition of done:** All planned read endpoints return canonical DTO envelopes.

2. **Document query parameters in route code/tests**
   - **Action:** Cover cursor, limit, filters, sort, label, and include-changes behavior.
   - **Expected files/modules:** Route files and `apps/web/tests/**`
   - **Depends on:** Subtask 1
   - **Definition of done:** Every public query parameter is validated and tested.

3. **Verify no write routes exist**
   - **Action:** Search route tree for patch/upsert handlers.
   - **Expected files/modules:** `apps/web/src/app/api/**`
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** The named mutation is not reachable through HTTP.

**Validation/tests:**

- Route contract tests for each endpoint.
- No-mutation-route boundary check.

---

### S7.4 — Preserve `/api/own/*` compatibility wrappers

**Goal:** Keep legacy own endpoints functional while delegating to api-client.

**Why it is needed:** The repository cannot prove that no external consumer depends on `/api/own/*`.

**Plan Reference:** Plan §6; §9 Phase 7; §12 risk 9.

**Files/modules affected:**

- `apps/web/src/app/api/own/home/route.ts`
- `apps/web/src/app/api/own/tier/route.ts`
- `apps/web/src/app/api/own/heroes/[hero]/route.ts`
- `apps/web/src/app/api/own/heroes-batch/route.ts`
- Compatibility route tests

**Dependencies:** S7.2 and S7.3.

**Acceptance criteria:**

- [ ] All existing `/api/own/*` paths remain available during migration.
- [ ] Wrappers delegate to api-client or canonical route handlers.
- [ ] Wrappers do not import db.
- [ ] Current externally visible response shape is preserved where practical.
- [ ] Removal criteria are documented as external-usage verification plus release observation.

**Subtasks:**

1. **Convert own routes to wrappers**
   - **Action:** Replace direct db calls with service calls or canonical route delegation.
   - **Expected files/modules:** `/api/own/**`
   - **Depends on:** S7.2
   - **Definition of done:** Legacy paths continue working without database coupling.

2. **Add compatibility tests**
   - **Action:** Assert legacy responses and status codes.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtask 1
   - **Definition of done:** Existing in-repo consumers and response expectations are protected.

3. **Record removal gate**
   - **Action:** Document that wrappers may be removed only after external usage verification and an agreed observation period.
   - **Expected files/modules:** Migration documentation or story release notes
   - **Depends on:** Subtask 2
   - **Definition of done:** Cleanup cannot occur merely because repository searches return no internal calls.

**Validation/tests:**

- Legacy route tests.
- Dependency-boundary search.

---

### S7.5 — Build route contract test coverage

**Goal:** Consolidate first-class route tests for all migrated endpoints.

**Why it is needed:** Existing route tests mock the wrong module and cover only four happy paths.

**Plan Reference:** Plan §11; §12 risk 14.

**Files/modules affected:**

- `apps/web/tests/__tests__/app/api/**`
- `apps/web/jest.config.js`
- `apps/web/tests/__mocks__/**`

**Dependencies:** S7.2–S7.4.

**Acceptance criteria:**

- [ ] Tests mock `@mlbb/api-client`, not db actions.
- [ ] Tests cover `200`, `400`, `404`, `409`, and `500`.
- [ ] Tests prove raw error messages are not returned.
- [ ] Tests cover batch limits and pagination query parsing.
- [ ] Both canonical and compatibility endpoints are covered.

**Subtasks:**

1. **Replace obsolete mocks**
   - **Action:** Remove Prisma/legacy-action mocks from web route tests.
   - **Expected files/modules:** `apps/web/tests/__mocks__/**`, route tests
   - **Depends on:** S7.2
   - **Definition of done:** Route tests exercise the actual public boundary.

2. **Add error and validation cases**
   - **Action:** Cover every error mapping and common invalid-input case.
   - **Expected files/modules:** Route tests
   - **Depends on:** S7.1–S7.4
   - **Definition of done:** Status and safe-error behavior are fully covered.

3. **Add pagination route cases**
   - **Action:** Cover cursor, limit, sort, filter, and batch input parsing.
   - **Expected files/modules:** Route tests
   - **Depends on:** Subtask 2
   - **Definition of done:** Public contract behavior is pinned.

**Validation/tests:**

- `pnpm --filter @mlbb/web test`
- `pnpm --filter @mlbb/web test:coverage`

---

## Epic E8 — Boundary enforcement and legacy cleanup

### S8.1 — Remove direct web-to-db dependencies

**Goal:** Make direct web access to db impossible through package dependencies.

**Why it is needed:** Runtime imports must be migrated before removing the declared dependency.

**Plan Reference:** Plan §1; §8; §9 Phase 8.

**Files/modules affected:**

- `apps/web/package.json`
- `pnpm-lock.yaml`
- `apps/web/src/**`

**Dependencies:** S7.5.

**Acceptance criteria:**

- [ ] `apps/web/package.json` no longer declares `@mlbb/db`.
- [ ] No web source imports `@mlbb/db` or Prisma.
- [ ] pnpm lockfile reflects the final dependency graph.
- [ ] Web build succeeds without db as a direct dependency.

**Subtasks:**

1. **Remove the web db dependency**
   - **Action:** Delete `@mlbb/db` from web dependencies and update the lockfile.
   - **Expected files/modules:** `apps/web/package.json`, `pnpm-lock.yaml`
   - **Depends on:** S7.5
   - **Definition of done:** pnpm can no longer resolve a direct web-to-db import as a declared dependency.

2. **Remove residual direct imports**
   - **Action:** Replace any remaining test, config, or server imports with api-client.
   - **Expected files/modules:** `apps/web/src/**`, `apps/web/tests/**`
   - **Depends on:** Subtask 1
   - **Definition of done:** Repository search finds no direct web db/Prisma imports.

**Validation/tests:**

- Web install, typecheck, tests, and build.
- Dependency-boundary search.

---

### S8.2 — Enforce package boundaries

**Goal:** Prevent future direct Prisma/db access from the web app.

**Why it is needed:** Removing a dependency alone is not a durable architectural guard.

**Plan Reference:** Plan §8; §9 Phase 8; §11.

**Files/modules affected:**

- `apps/web/eslint.config.mjs`
- Boundary verification script/test
- Root/package scripts as needed

**Dependencies:** S8.1.

**Acceptance criteria:**

- [ ] Web lint rules reject `@mlbb/db`, `@mlbb/db/*`, and Prisma imports.
- [ ] A repository verification task fails if direct web database access is reintroduced.
- [ ] Client components are prohibited from importing the api-client runtime entry.
- [ ] The rules do not reject `@mlbb/api-client/contracts`.

**Subtasks:**

1. **Add restricted-import lint rules**
   - **Action:** Ban db/Prisma imports and client runtime imports in web.
   - **Expected files/modules:** `apps/web/eslint.config.mjs`
   - **Depends on:** S8.1
   - **Definition of done:** Lint reports the intended violations.

2. **Add automated boundary verification**
   - **Action:** Add a repeatable check over web source and tests for forbidden imports.
   - **Expected files/modules:** `scripts/**` and package/root scripts
   - **Depends on:** Subtask 1
   - **Definition of done:** Full validation fails on a deliberately added forbidden import.

3. **Include boundary checks in final validation**
   - **Action:** Run the check as part of lint/full validation.
   - **Expected files/modules:** Root/package scripts
   - **Depends on:** Subtask 2
   - **Definition of done:** The constraint is executable in CI/local validation.

**Validation/tests:**

- Positive test for allowed contracts import.
- Negative tests for forbidden db, Prisma, and client-runtime imports.

---

### S8.3 — Remove legacy db actions and shared database types

**Goal:** Delete the old application action layer and duplicated/stale shared types.

**Why it is needed:** The old layer exposes database functionality as server actions and conflicts with the single api-client boundary.

**Plan Reference:** Plan §8–§9; §12 risks 7, 12–14.

**Files/modules affected:**

- `packages/db/src/actions/own-api.actions.ts`
- `packages/db/package.json`
- `packages/db/package.json` dependencies
- `packages/shared/src/types/prisma.ts`
- `packages/shared/src/types/hero.ts`
- `packages/shared/src/types/index.ts`
- `apps/web/tests/__tests__/helpers/test-data.ts`

**Dependencies:** S8.1.

**Acceptance criteria:**

- [ ] Legacy action file and package export are removed.
- [ ] No `"use server"` database query module remains.
- [ ] `db` no longer depends on shared.
- [ ] Stale `HeroModel` and duplicate database DTOs are removed or replaced by contract re-exports where compatibility requires.
- [ ] Test fixtures use canonical API DTOs.
- [ ] Seed tooling remains in db.

**Subtasks:**

1. **Remove the legacy action module**
   - **Action:** Delete the file and its package export after all consumers have migrated.
   - **Expected files/modules:** `packages/db/src/actions/own-api.actions.ts`, `packages/db/package.json`
   - **Depends on:** S8.1
   - **Definition of done:** No runtime or test code imports the legacy actions.

2. **Remove db’s shared dependency**
   - **Action:** Remove the now-unused workspace dependency and update the lockfile.
   - **Expected files/modules:** `packages/db/package.json`, `pnpm-lock.yaml`
   - **Depends on:** Subtask 1
   - **Definition of done:** The target dependency graph is acyclic and minimal.

3. **Retire stale shared database types**
   - **Action:** Remove `prisma.ts` and duplicate database DTO definitions; update all remaining imports.
   - **Expected files/modules:** `packages/shared/src/types/**`, web sources/tests
   - **Depends on:** S6.1
   - **Definition of done:** One canonical database-facing contract module remains.

4. **Update fixtures**
   - **Action:** Replace `HeroModel` fixtures with API contract fixtures.
   - **Expected files/modules:** `apps/web/tests/**`
   - **Depends on:** Subtask 3
   - **Definition of done:** Web tests contain no stale Prisma-shaped type.

**Validation/tests:**

- Db and web typechecks.
- Full unit test suites.
- Search for `@mlbb/db/actions/own-api` and `types/prisma`.

---

### S8.4 — Finalize db exports and deployment build cleanup

**Goal:** Leave db as a narrow Prisma infrastructure/query package.

**Why it is needed:** Legacy exports and direct generated-client paths must not remain available to app consumers.

**Plan Reference:** Plan §1, §4, §9 Phase 8, §12 risk 1.

**Files/modules affected:**

- `packages/db/package.json`
- `turbo.json`
- `apps/web/next.config.ts`
- `apps/web/vercel.json`
- `pnpm-lock.yaml`

**Dependencies:** S8.2 and S8.3.

**Acceptance criteria:**

- [ ] db exports only the narrow query modules required by api-client and operational tooling.
- [ ] Generated Prisma implementation details are not public app exports.
- [ ] Transpile configuration covers JIT api-client and required transitive db source.
- [ ] Turbo build ordering remains correct.
- [ ] Vercel build has one reliable Prisma-generation path.

**Subtasks:**

1. **Tighten db exports**
   - **Action:** Remove unused or infrastructure-only public exports.
   - **Expected files/modules:** `packages/db/package.json`
   - **Depends on:** S8.3
   - **Definition of done:** App packages can access only approved narrow db modules.

2. **Finalize transpile/build configuration**
   - **Action:** Confirm api-client and transitive db source build correctly in Next/Turbo.
   - **Expected files/modules:** `apps/web/next.config.ts`, `turbo.json`, `apps/web/vercel.json`
   - **Depends on:** S8.1
   - **Definition of done:** Local and Vercel builds use the same dependency graph.

3. **Verify clean dependency graph**
   - **Action:** Update the lockfile and run the final boundary check.
   - **Expected files/modules:** `pnpm-lock.yaml`, boundary verification
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** The final graph matches the approved architecture.

**Validation/tests:**

- Clean db build.
- Clean web build.
- Package export resolution check.

---

## Epic E9 — Full validation and integration verification

### S9.1 — Add PostgreSQL integration verification

**Goal:** Verify extracted queries, mappings, pagination, and transactions against a real disposable PostgreSQL database.

**Why it is needed:** Prisma JSON filters, ordering, cursors, and transactions need database-level verification.

**Plan Reference:** Plan §11; §12 risks 4–6, 10.

**Files/modules affected:**

- `packages/db/tests/integration/**`
- `packages/api-client/tests/integration/**`
- Integration-test scripts/configuration
- `compose.yml` only if required for the dedicated test database

**Dependencies:** S8.3.

**Acceptance criteria:**

- [ ] Integration tests use a dedicated disposable PostgreSQL database, not runtime configuration.
- [ ] Migrations are applied before tests.
- [ ] Hero list/detail, batch, relations, emblems, items, and patches are covered.
- [ ] Cursor pages have no duplicates or skipped stable-order records.
- [ ] Patch snapshot rollback and conflict behavior are verified.
- [ ] Hero-name uniqueness assumptions are checked against fixture/migration data.

**Subtasks:**

1. **Create the integration-test database lifecycle**
   - **Action:** Add scripts/configuration to prepare and clean the dedicated test database.
   - **Expected files/modules:** db/api-client test scripts, optional `compose.yml` test service
   - **Depends on:** S8.3
   - **Definition of done:** Tests can run repeatably against a clean PostgreSQL schema.

2. **Add database query integration tests**
   - **Action:** Test explicit selects, filters, stable ordering, cursors, batch retrieval, and patch transactions.
   - **Expected files/modules:** `packages/db/tests/integration/**`
   - **Depends on:** Subtask 1
   - **Definition of done:** Database query behavior is verified against PostgreSQL.

3. **Add api-client integration tests**
   - **Action:** Verify validation, DTO mapping, JSON normalization, and error translation over real query results.
   - **Expected files/modules:** `packages/api-client/tests/integration/**`
   - **Depends on:** Subtask 2
   - **Definition of done:** Public DTOs match the approved contract for persisted data.

4. **Evaluate indexes**
   - **Action:** Run query plans for planned list/filter paths and record whether additional indexes are required.
   - **Expected files/modules:** Integration-test/query-plan outputs or migration documentation
   - **Depends on:** Subtask 2
   - **Definition of done:** Index decisions are based on actual query plans; no speculative repository is introduced.

**Validation/tests:**

- Dedicated integration test commands.
- Migration application and rollback verification.

---

### S9.2 — Run clean install and full quality validation

**Goal:** Prove the repository builds and passes all configured checks from a clean state.

**Why it is needed:** Prisma generation and JIT package resolution can fail only in clean/cache-restored environments.

**Plan Reference:** Plan §9 Phase 9; §11.

**Files/modules affected:** No feature files; validation configuration only if failures expose build gaps.

**Dependencies:** S8.4 and S9.1.

**Acceptance criteria:**

- [ ] A clean pnpm install succeeds.
- [ ] Prisma validation and generation succeed.
- [ ] Db, api-client, and web tests pass.
- [ ] Root lint, typecheck, test, and build pass.
- [ ] No forbidden dependency boundary exists.

**Subtasks:**

1. **Run clean install and Prisma generation**
   - **Action:** Remove generated/install state and reinstall from the lockfile.
   - **Expected files/modules:** Generated Prisma output and node_modules only
   - **Depends on:** S8.4
   - **Definition of done:** Prisma and workspace dependencies regenerate from source declarations.

2. **Run package-level tests**
   - **Action:** Run db, api-client, and web test/coverage commands.
   - **Expected files/modules:** None
   - **Depends on:** S9.1
   - **Definition of done:** All package tests pass.

3. **Run root quality commands**
   - **Action:** Run lint, typecheck, test, and build.
   - **Expected files/modules:** None
   - **Depends on:** Subtasks 1–2
   - **Definition of done:** All required root checks pass.

4. **Run boundary verification**
   - **Action:** Execute the automated import/dep check.
   - **Expected files/modules:** Boundary verification scripts
   - **Depends on:** Subtask 3
   - **Definition of done:** Web has no direct db/Prisma import and client code has no server runtime import.

**Validation/tests:**

```bash
pnpm install
pnpm --filter @mlbb/db exec prisma validate
pnpm --filter @mlbb/db db:generate
pnpm --filter @mlbb/db test
pnpm --filter @mlbb/api-client test
pnpm --filter @mlbb/api-client test:coverage
pnpm --filter @mlbb/web test
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

---

### S9.3 — Verify preview behavior and final traceability

**Goal:** Confirm the migrated pages and endpoints work in a production-like Next.js deployment.

**Why it is needed:** Package transpilation, server-only enforcement, Prisma generation, and route behavior must be verified together.

**Plan Reference:** Plan §11; §12 risks 1, 4, 8–9, 11.

**Files/modules affected:** No planned feature changes; only defects discovered during smoke testing.

**Dependencies:** S9.2.

**Acceptance criteria:**

- [ ] Home, hero-tier, heroes, hero detail, counter-pick, and emblem pages render.
- [ ] Canonical list/detail/matchup/patch endpoints return expected contracts.
- [ ] `/api/own/*` compatibility paths still work.
- [ ] No client bundle includes Prisma/db code.
- [ ] Cron routes retain existing behavior and are not represented as cache invalidation.
- [ ] Every approved plan phase maps to completed stories.

**Subtasks:**

1. **Run preview smoke tests**
   - **Action:** Exercise representative pages and all read endpoints in a preview deployment.
   - **Expected files/modules:** None
   - **Depends on:** S9.2
   - **Definition of done:** All representative flows succeed without runtime import or database errors.

2. **Verify client bundle boundaries**
   - **Action:** Inspect client/server output for Prisma, pg, and db runtime leakage.
   - **Expected files/modules:** Build output inspection
   - **Depends on:** S9.2
   - **Definition of done:** Database code exists only in server output.

3. **Verify compatibility usage before wrapper removal**
   - **Action:** Check external usage evidence and decide whether `/api/own/*` can be retired in a later change.
   - **Expected files/modules:** Route inventory/release verification
   - **Depends on:** S9.2
   - **Definition of done:** Compatibility wrappers are not removed without evidence.

4. **Complete traceability review**
   - **Action:** Confirm every plan phase, required test level, and named cleanup is covered by completed stories.
   - **Expected files/modules:** Backlog/implementation record
   - **Depends on:** Subtasks 1–3
   - **Definition of done:** No approved plan requirement is unimplemented or silently dropped.

**Validation/tests:**

- Preview page smoke tests.
- Read endpoint smoke tests.
- Compatibility endpoint smoke tests.
- Client bundle inspection.
- Final traceability checklist review.

---

# 4. Dependency graph

```text
E1. Prisma/db baseline
├── S1.1 Generated-client/Turbo baseline
├── S1.2 Prisma versions/environment
└── S1.3 db test harness
       │
       ├── S2.1 DB query contracts/errors
       │      ├── S2.2 Hero list/detail
       │      │      └── S2.3 Batch/matchup/counter
       │      ├── S2.4 Statistics/emblems/items
       │      └── S2.5 Patch read/upsert
       │
       └── S3.1 api-client scaffold
              ├── S3.2 Contracts/validation
              │      └── S3.3 Cursor/errors/mappers/tests
              │
              └── S4.1 Hero services
                     ├── S4.2 Batch/matchup services
                     ├── S4.3 Statistics/home services
                     ├── S4.4 Emblem/item services
                     └── S4.5 Patch services/read facade
                            │
                            └── S5.1 Patch mutation
                                   │
                                   └── S6.1 Web contract/dependency wiring
                                          ├── S6.2 Home/tier
                                          ├── S6.3 Hero pages
                                          ├── S6.4 Counter/emblem
                                          └── S6.5 Sitemap/scheduler
                                                 │
                                                 └── S7.1 Route validation/errors
                                                        ├── S7.2 Existing/cron routes
                                                        ├── S7.3 New read routes
                                                        ├── S7.4 Compatibility wrappers
                                                        └── S7.5 Route tests
                                                               │
                                                               ├── S8.1 Remove web db dependency
                                                               ├── S8.2 Enforce boundaries
                                                               ├── S8.3 Remove legacy actions/types
                                                               └── S8.4 Finalize exports/build
                                                                      │
                                                                      ├── S9.1 PostgreSQL integration
                                                                      └── S9.2 Clean/full validation
                                                                             │
                                                                             └── S9.3 Preview/traceability
```

Parallelizable branches:

- S2.4 and S2.5 may proceed in parallel after S2.1.
- S3.1–S3.3 may proceed in parallel with E2 after S1.1.
- S4.2, S4.4, and S4.5 may proceed in parallel after their db-query dependencies are available.
- S6.2–S6.5 may be implemented in parallel after S6.1.
- S7.3 may proceed alongside S7.2 after S7.1, but route consolidation waits for both.

---

# 5. Critical path

The critical implementation path is:

```text
S1.1
→ S1.3
→ S2.1
→ S2.2
→ S3.1
→ S3.2
→ S3.3
→ S4.1
→ S4.2
→ S6.1
→ S6.3
→ S7.1
→ S7.2
→ S7.4
→ S7.5
→ S8.1
→ S8.2
→ S8.3
→ S8.4
→ S9.2
→ S9.3
```

The patch mutation path joins the critical path at S5.1 but does not block server rendering unless patch page composition is required for the approved read facade.

Integration verification is a final gate:

```text
S8.3 → S9.1 → S9.2 → S9.3
```

No story should bypass these gates by importing db directly from web.

---

# 6. Final implementation checklist

## Baseline

- [ ] Prisma generated-client output, db exports, and Turbo cache paths agree.
- [ ] Prisma adapter/client/CLI versions are aligned.
- [ ] PostgreSQL environment documentation is accurate.
- [ ] db test and coverage scripts are operational.

## Database boundary

- [ ] Internal query contracts contain no Prisma types.
- [ ] Database errors are translated inside db.
- [ ] Hero list/detail queries use explicit selected fields.
- [ ] Batch retrieval uses one query.
- [ ] Matchup queries filter relation types.
- [ ] Statistic queries require explicit scope.
- [ ] Emblem/item queries are bounded and stable.
- [ ] Patch read and transactional upsert queries exist.

## api-client

- [ ] Package exposes only runtime and contracts entries.
- [ ] Runtime entry is server-only.
- [ ] Contracts are Prisma-free and client-safe.
- [ ] Cursor codec is opaque and validated.
- [ ] DTO/JSON mappers normalize legacy read data.
- [ ] Public errors are independent of Prisma/db errors.
- [ ] All approved read services are implemented.
- [ ] Only `patchesApi.upsertSnapshot` is exposed as a named mutation.
- [ ] No generic CRUD is exposed.

## Web migration

- [ ] Web declares `@mlbb/api-client`.
- [ ] Client components import only contracts.
- [ ] Home uses `homeApi`.
- [ ] Hero-tier page/layout use hero services.
- [ ] Hero directory and detail use hero services.
- [ ] Counter-pick and emblem pages use api-client.
- [ ] Sitemap uses paginated hero services.
- [ ] Scheduler uses api-client and has no new cache semantics.
- [ ] Metadata/page duplicate reads use request-local memoization.

## HTTP migration

- [ ] Route validation and error mapping are centralized.
- [ ] Existing canonical routes use api-client.
- [ ] Paginated/domain read routes are added.
- [ ] Hero-not-found returns `404`.
- [ ] Batch input is capped at 50.
- [ ] Raw database messages are not returned.
- [ ] `/api/own/*` wrappers delegate through api-client.
- [ ] No mutation route is added.
- [ ] Cron routes remain separate from data/cache behavior.

## Cleanup and enforcement

- [ ] Web no longer declares or imports db.
- [ ] Lint rejects db/Prisma imports.
- [ ] Automated boundary verification exists.
- [ ] Legacy `own-api.actions.ts` is deleted.
- [ ] db no longer depends on shared.
- [ ] Stale shared Prisma/duplicate database types are removed.
- [ ] db exports only approved query modules/tooling.
- [ ] Vercel has one reliable Prisma generation path.

## Validation

- [ ] Db query unit tests pass.
- [ ] API-client unit tests pass.
- [ ] Cursor/pagination tests pass.
- [ ] DTO and JSON normalization tests pass.
- [ ] Error translation tests pass.
- [ ] Route tests pass.
- [ ] Page/component tests pass.
- [ ] PostgreSQL integration tests pass.
- [ ] Clean install/build passes.
- [ ] Preview smoke tests pass.
- [ ] Client bundle contains no Prisma/db runtime code.
- [ ] Traceability review confirms no approved plan requirement was omitted.

---

# 7. Traceability matrix

| Plan phase/requirement | Epic | Stories | Exit evidence |
|---|---|---|---|
| Phase 2 — Database query extraction | E2 | S2.1–S2.5 | Narrow db query modules and db query tests |
| Phase 3 — api-client scaffolding | E3 | S3.1–S3.3 | Server-only package, contracts, validation, runtime primitives, test setup |
| Phase 4 — Read-service implementation | E4 | S4.1–S4.5 | Complete approved read facade and unit tests |
| Phase 5 — Named mutation implementation | E5 | S5.1 | Transactional patch-snapshot mutation with no HTTP route |
| Phase 6 — Server-rendering migration | E6 | S6.1–S6.5 | All pages, sitemap, and scheduler use api-client |
| Phase 7 — HTTP route migration | E7 | S7.1–S7.5 | Canonical routes, new read routes, compatibility wrappers, route tests |
| Phase 8 — Boundary enforcement and cleanup | E8 | S8.1–S8.4 | No web db access, no legacy action/types, finalized build graph |
| Phase 9 — Full validation/integration | E9 | S9.1–S9.3 | PostgreSQL, clean install/build, preview, bundle and traceability checks |
| Server-only in-process architecture | E3, E6, E8 | S3.1, S6.1, S8.1, S8.2 | Runtime/import boundaries enforced |
| db owns Prisma and narrow queries | E1, E2, E8 | S1.1–S1.3, S2.1–S2.5, S8.4 | Prisma infrastructure and query ownership remain in db |
| Stable application contracts | E3, E4 | S3.2, S4.1–S4.5 | Canonical DTOs/services replace response envelopes |
| Prisma/query leakage prevention | E2, E3, E8 | S2.1, S3.2, S3.3, S8.1, S8.2 | No Prisma types/objects in public contracts |
| Cursor pagination | E2, E3, E4, E7, E9 | S2.2–S2.5, S3.3, S4.1–S4.5, S7.1–S7.3, S9.1 | Stable opaque cursors and pagination tests |
| N+1 elimination | E2, E4, E9 | S2.3, S4.2, S9.1 | One-query batch regression and integration tests |
| Error containment | E2, E3, E7 | S2.1, S3.3, S7.1, S7.5 | Safe public errors and route status tests |
| `/api/own/*` compatibility | E7 | S7.4 | Legacy wrappers retained and tested |
| No unauthorized mutation endpoint | E5, E7, E8 | S5.1, S7.3, S7.5, S8.2 | Mutation exists only as an internal named service |
| No caching redesign | E6, E7 | S6.5, S7.2 | Scheduler/cron retain existing read behavior |
| Database-facing type cleanup | E3, E6, E8 | S3.2, S6.1, S8.3 | One canonical contract set; stale Prisma types removed |
| Dependency-boundary verification | E8, E9 | S8.1, S8.2, S9.2, S9.3 | Lint/search/build/bundle checks fail on violations |

## Risk traceability

| Plan risk | Addressed by |
|---|---|
| Generated-client path/cache mismatch | S1.1, S8.4 |
| Prisma version drift | S1.2 |
| SQLite/PostgreSQL environment inconsistency | S1.2 |
| Non-unique hero name and casing | S2.2, S6.3, S9.1 |
| Batch N+1 | S2.3, S4.2, S9.1 |
| Unbounded relation/patch loading | S2.2, S2.5, S4.1, S4.5 |
| Database functions exposed as Server Actions | S8.3 |
| Raw database errors | S2.1, S3.3, S7.1, S7.5 |
| Duplicate API surfaces | S7.2–S7.5 |
| Cron/cache behavior mismatch | S6.5, S7.2 |
| JSON values cast without validation | S3.2, S3.3, S4.1, S4.4, S9.1 |
| Duplicate/stale DTOs | S3.2, S6.1, S8.3 |
| Incorrect route test mock | S7.5 |
| Synthetic home leaderboard data | S4.3, S6.2 |
| Missing query indexes | S9.1 query-plan evaluation |
| External `/api/own/*` usage unknown | S7.4, S9.3 |
