# Data Model

Everything MLBB Hub shows comes from a **read-mostly PostgreSQL snapshot** of MLBB game
data. This document explains the schema, the query layer on top of it, and how data gets
in.

---

## Where the data lives

```
packages/db/prisma/schema.prisma   ← source of truth for tables and relations
        │
        │  prisma generate  →  packages/db/generated/client
        ▼
packages/db/src/queries/*.ts        ← typed, cursor-aware query functions
        │
        │  @mlbb/db exports map
        ▼
packages/api-client/src/services/   ← validation + mapping to DTOs
        ▼
apps/web                            ← pages and API routes
```

The Prisma client is generated into `packages/db/generated/client` (not
`node_modules`), because Next.js must transpile workspace TypeScript source. That output
is **not committed** — run `pnpm run prisma:generate` after install or a schema change.

---

## Entity overview

```
                         ┌──────────────┐
                         │    Hero      │  the central entity
                         │  (id, name,  │
                         │   tier,      │
                         │   score)     │
                         └──┬───┬───┬───┘
        ┌────────────────────┘   │   └──────────────────────┐
        │                        │                          │
        ▼                        ▼                          ▼
 ┌─────────────┐        ┌──────────────┐           ┌──────────────────┐
 │  Statistic  │        │   Skill      │           │ ExtraSkill       │
 │ pick/win/   │        │ one per      │           │ alternate        │
 │ ban rates   │        │ hero         │           │ variants         │
 │ per rank +  │        └──────────────┘           └──────────────────┘
 │ timeframe   │
 └─────────────┘

        ┌────────────────────────┐      ┌────────────────────┐
        │      Relation         │      │    RelatedHero     │
        │ counters /            │      │ "similar heroes"   │
        │ weak_against /        │      └────────────────────┘
        │ synergies             │
        └────────────────────────┘

        ┌──────────────┐  ┌──────────────────┐  ┌─────────────────┐
        │    Rank      │  │ DiscussionPost    │  │     Guide       │
        └──────────────┘  └──────────────────┘  └────────┬────────┘
                                                         │ 1:N
                                                  ┌──────┴───────┐
                                                  │  GuideBuild  │
                                                  └──────────────┘

  Independent tables:  Item      Emblem
  Patch tracking:       PatchRelease 1:N PatchChange
```

---

## Models

### `Hero`

The aggregate root. `id` is the upstream MLBB hero id (no auto-increment).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `Int` | Primary key, from upstream dataset |
| `hero_name` | `String` | Display name, also the public route segment (`/heroes/Aamon`) |
| `channel_id` | `Int` | Upstream channel reference |
| `img_src` | `String` | Artwork URL |
| `primary_role` | `String?` | Display role |
| `tier` | `String` | `S`, `SS`, `A`, `B`, `C`, `D` |
| `previous_tier` | `String?` | Powers the tier-movement arrow in the UI |
| `score` | `Float` | Ranking score; default sort is `score_desc` |
| `ban_rate` / `contested` | `Float?` / `Boolean?` | Draft context |
| `role`, `lane`, `speciality` | `Json` | Arrays — see [JSON columns](#json-columns) |
| `lore`, `region`, `release_date` | `String?` | Flavour text |
| `price_gold`, `price_diamond` | `Int?` | Purchase cost |
| `damage_type`, `basic_attack_type`, `skill_resource` | `String?` | Combat profile |
| `base_stats`, `ratings`, `stats_level_15`, `stats_growth`, `insight` | `Json?` | Numeric detail, upstream-shaped |
| `tier_score`, `tier_ban_rate` | `Float?` | Tier-specific metrics |
| `statistics_updated_at` | `DateTime?` | Freshness marker for the UI |

Relations: `statistics`, `relations`, `skills`, `extra_skills`, `ranks`,
`discussion_posts`, `related_heroes`, `guides`.

### `Statistic`

A pick/win/ban snapshot for one hero at one rank, one timeframe, one capture time.

```prisma
@@unique([hero_id, timeframe_id, rank_id, created_at])
```

The composite unique key is what makes re-seeding idempotent: running the seed twice
updates rows rather than duplicating them.

**Statistics always need a scope.** A hero's rates are meaningless without knowing
rank and timeframe, which is why `homeSummaryInputSchema` refuses a partial scope
(`rankId` without `timeframeId` is a validation error).

### `Relation`

Directed matchup edge between two heroes.

```prisma
enum RelationType { counters, weak_against, synergies }
@@unique([hero_id, related_hero_id, type])
```

| Column | Notes |
|--------|-------|
| `hero_id` | The subject hero |
| `related_hero_id` | The other hero |
| `type` | `counters` (this hero beats them), `weak_against` (they beat this hero), `synergies` |
| `weighted_score` | Ranking weight; default sort is `weighted_score desc` |
| `tier`, `hero_name`, `img_src`, `role`, `lane`, `speciality` | Denormalized copy of the related hero so a matchup list needs no join |

> Denormalization is deliberate: rendering a counter table must not fan out into a join
> per row. The tradeoff is that these columns must be refreshed by the seed.

### `Skill` and `ExtraSkill`

`Skill` holds the canonical ability of a hero (`@@unique([hero_id, skill_key])`).
`ExtraSkill` holds alternate/ situational variants that must be preserved rather than
collapsed — `@@unique([hero_id, skill_key, skill_name])` plus `source_skill_key` keeps
them distinguishable. Migration `20260915182000_preserve_extra_skill_variants` introduced
this table for exactly that reason.

### `Rank`, `DiscussionPost`

Simple hero-scoped lookups with composite primary keys (`@@id([hero_id, id])`).

### `RelatedHero`

"We might also like…" links — separate from `Relation` because they are editorial
similarity, not matchup strength.

### `Guide` and `GuideBuild`

A gameplay guide plus its build variants. `GuideBuild.battle_spell` is nullable
(migration `20260915180500_allow_null_guide_battle_spell`), and `emblem` is `Json`.
Composite keys: `@@id([hero_id, id])` on `Guide`, `@@id([guide_hero_id, guide_id, id])`
on `GuideBuild`.

### `Item`

Store items with `category`, `stats`, passive description and pricing.
Categories used by the API: `Attack`, `Attack & Magic`, `Attack, Magic & Defense`,
`Defense`, `Magic`, `Movement`.

### `Emblem`

Emblem definitions with a `Json` `attributes` array, mapped to
`EmblemAttributeDto[] { label, value }` for the UI.

### `PatchRelease` and `PatchChange`

```prisma
model PatchRelease {
  id          String   @id @default(cuid())
  label       String   @unique     // e.g. "1.9.24"
  version     String?
  source      String
  source_url  String?
  published_at DateTime?
  captured_at DateTime @default(now())
  notes       String?
}

model PatchChange {
  patch_release_id  String
  subject_type      String   // hero | item | system | ui
  subject_identifier String  // e.g. "Aamon"
  change_type       String   // buff | nerf | rework | new | removed | adjusted
  summary           String
  excerpt           String?
  @@unique([patch_release_id, subject_identifier])
}
```

`source` / `source_url` record **provenance** — where this patch metadata came from.
`captured_at` is when the snapshot was taken, which is what the UI shows as
"last updated". Note that `PatchChange` is unique per release + subject, so a change is
one row per subject per patch, not one row per line item.

`upsertPatchSnapshot({ replaceChanges, changes })` writes a whole release atomically:
with `replaceChanges: true` the release's existing changes are deleted and replaced, so
re-running ingestion for the same patch is safe.

---

## JSON columns

`role`, `lane`, `speciality`, `base_stats`, `ratings`, `stats_level_15`,
`stats_growth`, `insight`, `stats`, `tags`, `attributes` and `emblem` are `Json`.

**Why:** the shape comes from an upstream API we do not control. Modelling it as JSON
means a new upstream field does not require a migration.

**How it is handled:**

- Filtering on array columns uses Postgres array containment via Prisma:
  `role: { array_contains: [role] }`.
- `HeroDetailRecord` types them as `unknown` at the DB layer
  (`packages/db/src/queries/types.ts`).
- Mappers narrow them to typed DTOs:
  `HeroRole[]`, `HeroLane[]`, `HeroSpeciality[]`, `JsonValue`, `EmblemAttributeDto[]`.
- The API contract exposes `JsonValue` recursively, so clients get a real type rather
  than `any`.

**Rule:** never surface a `Json` column directly to a page. Always go through a mapper in
`packages/api-client/src/internal/mappers/`.

---

## The Query Layer

`packages/db/src/queries/` contains plain async functions — no classes, no ORM
abstraction layer. Each function:

1. Clamps the limit against module constants (`HERO_LIST_DEFAULT_LIMIT = 50`,
   `HERO_LIST_MAX_LIMIT = 200`, `HERO_RELATION_MAX_LIMIT = 100`).
2. Builds a `where` clause and a **deterministic, tie-broken** `orderBy`.
3. Selects explicit columns (never `include`-everything) via a module-level
   `select` constant.
4. Wraps the call in `withDatabaseErrors(...)`.

### Tie-breaking matters

Every `orderBy` ends with `id` (and usually `hero_name`) as a tie-breaker:

```ts
orderBy: [
  { score: "desc" },
  { hero_name: "asc" },
  { id: "asc" },       // ← guarantees a stable total order
]
```

Without the final `id`, two heroes with equal score could swap between pages and be
skipped or duplicated by the keyset cursor.

### Keyset pagination

```ts
...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
```

Prisma's `cursor` + `skip: 1` positions *after* the cursor row. Combined with the
stable `orderBy` above, this is safe for concurrent writes.

### Available functions

| Module | Functions |
|--------|-----------|
| `queries/heroes.ts` | `listHeroes`, `findHeroByName`, `findHeroesByNames`, `findHeroMatchups`, `findCounterOptions` |
| `queries/statistics.ts` | `findLatestStatistic`, `listStatistics`, `listStatisticLeaders` |
| `queries/emblems.ts` | `listEmblems`, `findEmblemById` |
| `queries/items.ts` | `listItems`, `findItemById` |
| `queries/patches.ts` | `findLatestPatchRelease`, `findPatchReleaseByLabel`, `listPatchChanges`, `upsertPatchSnapshot` |

### Export rules

`packages/db/package.json` publishes only seven subpaths:

```json
"./errors", "./queries/heroes", "./queries/statistics",
"./queries/emblems", "./queries/items", "./queries/patches", "./queries/types"
```

Notably **`./client` is not exported**. `@mlbb/api-client` cannot import the raw Prisma
client — it only gets query functions and error types. Adding an export means adding it
to `allowedDbExports` in `scripts/verify-boundaries.mjs`, which will fail loudly
otherwise.

---

## Connection and Client Lifecycle

`packages/db/src/client.ts`:

```ts
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 7 });
const adapter = new PrismaPg(pool, { disposeExternalPool: true });
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });
```

- **`max: 7`** — matches serverless Postgres pooler limits (e.g. PgBouncer in transaction
  mode). Raise it only if your hosting provider allows more.
- **`disposeExternalPool: true`** — the adapter owns the pool's lifecycle, so Prisma can
  dispose of it on shutdown.
- **Dev singleton** — the instance is stashed on `globalThis` when
  `NODE_ENV !== "production"` so hot reloads do not leak connections.
- **Prisma 7 driver adapter** — `@prisma/adapter-pg` means Prisma speaks to Postgres via
  `pg`, no Rust query engine binary. This is why `@prisma/engines` is allow-listed in
  `pnpm-workspace.yaml`.
- **`import "dotenv/config"`** — the package loads `.env` itself, so scripts and tests
  work from the package directory without extra setup.

---

## Migrations

```bash
pnpm run prisma:migrate    # prisma migrate dev
pnpm run prisma:studio     # browse data in a GUI
pnpm run prisma:reset      # drop, re-migrate, re-seed (destructive)
```

Existing migrations, in order:

| Migration | Purpose |
|-----------|---------|
| `20251128065909_initial` | Core tables: heroes, statistics, relations, skills, ranks |
| `20260720002409_mig` | Hero metadata expansion |
| `20260914202500_support_heroes_dataset` | Guides, guide builds, extra skills, related heroes |
| `20260915180500_allow_null_guide_battle_spell` | `GuideBuild.battle_spell` → nullable |
| `20260915182000_preserve_extra_skill_variants` | `ExtraSkill` table |
| `20260917022830_add_patch_release_metadata` | `PatchRelease` + `PatchChange` |

`prisma.config.ts` (Prisma 7 style) points at `prisma/schema.prisma`, the migrations
path, and the `tsx prisma/seed.ts` seed command.

### Adding a field to a hero

1. Edit `Hero` in `packages/db/prisma/schema.prisma`.
2. `pnpm run prisma:migrate --name add_hero_field` (it will prompt for a name).
3. Run `pnpm run prisma:generate`.
4. Add the column to `heroDetailSelect` / `heroSummarySelect` in
   `packages/db/src/queries/heroes.ts`.
5. Add it to `HeroDetailRecord` in `packages/db/src/queries/types.ts`.
6. Add the camelCase field to `HeroDetailDto` in
   `packages/api-client/src/contracts/heroes.ts` and map it in
   `internal/mappers/heroes.ts`.
7. Update the seed if the source data provides it.
8. Test: `pnpm --filter @mlbb/db test` and `pnpm --filter @mlbb/api-client test`.

Skipping step 4 is the most common mistake — Prisma will not return a column that is
not in the `select`.

---

## Seeding

```bash
pnpm run prisma:seed    # tsx prisma/seed.ts
```

Sources, all checked in under `packages/db/prisma/initial-data/`:

| File | Loaded into |
|------|-------------|
| `heroes-data.json` | `Hero`, plus nested `skills`, `statistics`, `relations`, `guides` |
| `get_item_list.json` | `Item` |
| `get_emblem_list.json` | `Emblem` |
| `get_hero_statistics.json` | `Statistic` |
| `get_top_heroes.json` | Tier ordering inputs |

The script:

1. Walks up from `process.cwd()` to find the repo root (the file containing `.env`).
2. Loads env files in precedence order: `.env.development.local`, `.env.local`, `.env`.
3. Reads each JSON file (missing files are skipped, not fatal).
4. Upserts row by row using `prisma.<model>.upsert({ where: { id } })`.
5. Finally calls `upsertPatchSnapshot()` to record patch metadata.

Because every write is an upsert keyed on the upstream id, **re-running the seed is
safe and idempotent**. It updates in place rather than duplicating.

To inspect what actually landed:

```bash
pnpm run prisma:studio
```

---

## Testing Against the Database

Unit tests in `packages/db/tests/` mock Prisma (`tests/__mocks__/prisma.ts`) and assert
query construction. Integration tests hit a real database:

```bash
pnpm test:integration
```

`scripts/run-integration-tests.mjs` provisions an ephemeral PostgreSQL on
`127.0.0.1:5433/mlbb_test`, runs migrations and seed, then executes the integration
suites. It hard-codes that URL and **throws** if the URL does not match exactly, so it
can never run against your development database.

---

## Related

- [Architecture](./architecture.md) — how this layer fits into the request flow
- [API Reference](./api-reference.md) — the HTTP surface over this data
- [Development Guide](./development-guide.md) — conventions, testing, boundaries