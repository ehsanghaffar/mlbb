# Getting Started

This guide takes you from an empty checkout to a running MLBB Hub on
<http://localhost:3000>.

---

## What you need first

| Tool | Version | Check |
|------|---------|-------|
| Node.js | 20 or newer | `node -v` |
| pnpm | 12.x (see `devEngines` in `package.json`) | `pnpm -v` |
| Docker | any recent version (only for the local PostgreSQL) | `docker -v` |
| Git | any | `git --version` |

Everything else is installed for you.

---

## Quick Start

```bash
# 1. Install dependencies for every workspace package
pnpm install

# 2. Create your local env file
cp .env.example .env
# then open .env and fill in at minimum:
#   DATABASE_URL, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, AUTH_SECRET

# 3. Start PostgreSQL in Docker
docker compose up -d postgres

# 4. Generate the Prisma client and apply migrations
pnpm run prisma:generate
pnpm run prisma:migrate

# 5. Load the checked-in MLBB dataset (heroes, items, emblems, statistics)
pnpm run prisma:seed

# 6. Start the Next.js dev server
pnpm dev
```

Open <http://localhost:3000>. The homepage renders the meta summary; `/hero-tier`
renders the full tier list.

### About step 5 (the seed)

`packages/db/prisma/initial-data/` contains JSON snapshots of the upstream MLBB API
(`heroes-data.json`, `get_item_list.json`, `get_emblem_list.json`,
`get_hero_statistics.json`, `get_top_heroes.json`). The seed script upserts them into
PostgreSQL. There is **no live upstream fetch** — the app is fully usable offline once
seeded. To explore the data without writing code:

```bash
pnpm run prisma:studio
```

---

## Environment variables

`.env.example` is the source of truth. Summary:

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | yes | PostgreSQL connection used by the `pg` runtime adapter and the Prisma CLI |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | yes | Read by `compose.yml` to configure the container |
| `AUTH_SECRET` | yes | NextAuth session signing key |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | optional | Google sign-in; sign-in UI degrades without it |
| `RAPID_API_KEY` | optional | English→Persian translation of skill text (`@mlbb/shared/translate`) |
| `NEXT_PUBLIC_APP_URL` | optional | Base URL used by `absoluteUrl()` helpers |
| `MLBB_DATABASE_POSTGRES_URL` | optional | Preferred pooled connection for hosted environments |
| `MLBB_DATABASE_PRISMA_DATABASE_URL` | optional | Separate direct connection for the Prisma CLI |
| `AI_BASE_URL` | optional | OpenAI-compatible API base URL for `/ai-chat` |
| `AI_API_KEY` | optional | Server-side API key for the chat provider |
| `AI_MODEL` | optional | Model id sent to `/chat/completions` |
| `AI_MAX_TOKENS` | optional | Max completion tokens (default `500`) |
| `AI_TIMEOUT_MS` | optional | Provider request timeout in ms (default `30000`) |
| `AI_RATE_LIMIT_RPM` | optional | Per-IP requests per minute (default `10`; in-memory only) |

> Note: `.env`, `.env.local` and `apps/web/.env` are gitignored. Never commit real keys.
>
> AI chat is disabled until `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL` are all set.
> The in-memory rate limiter is per process and is not a global limit across serverless instances.

---

## Repository layout

```
mlbb/
├── apps/
│   └── web/                     # The Next.js 16 application (App Router)
│       ├── content/blog/        # Markdown blog posts (frontmatter + body)
│       ├── public/              # Static images, OG images, icons
│       ├── src/
│       │   ├── app/             # Routes: pages, API route handlers, sitemap, robots
│       │   ├── components/      # App-specific React components
│       │   └── lib/             # auth, server data loaders, API route helpers
│       └── tests/               # Jest tests + mocks
├── packages/
│   ├── api-client/              # Service layer + Zod contracts (server-only)
│   ├── db/                      # Prisma schema, queries, error translation
│   ├── shared/                  # Cross-cutting utils, hooks, blog engine, translation
│   ├── ui/                      # shadcn/ui component library + global CSS
│   ├── eslint-config/           # Shared ESLint flat configs
│   └── typescript-config/       # Shared tsconfig presets (base, nextjs)
├── scripts/                     # Boundary verification, integration test & smoke runners
├── docs/                        # You are here
├── compose.yml                  # Local PostgreSQL (dev + ephemeral test container)
├── turbo.json                   # Task graph and cache config
└── pnpm-workspace.yaml          # Workspace globs
```

---

## Common tasks

```bash
pnpm dev                    # Run every package's dev task (only web has one)
pnpm build                  # Turbo build, honouring the dependency graph
pnpm typecheck              # tsc --noEmit across all packages
pnpm lint                   # Boundary check first, then ESLint everywhere
pnpm test                   # Boundary test + every package's unit tests
pnpm test:coverage          # Coverage report per package
pnpm test:integration       # Requires the ephemeral test DB (see below)
pnpm smoke:preview          # Boot a production build and hit key routes
pnpm run check:boundaries   # Verify the web app never imports @mlbb/db
pnpm run format             # Prettier over all TS/JS/JSON/CSS/MD
```

### Running the integration tests

Integration tests talk to a **separate, throwaway database** so they can migrate and
seed freely. `scripts/run-integration-tests.mjs` starts it for you:

```bash
docker compose --profile test up -d postgres-test   # or let the script do it
pnpm test:integration
```

The script hard-codes `postgresql://…@127.0.0.1:5433/mlbb_test` and refuses to run
against any other host/port/database — a deliberate guard so it can never wipe your
development data.

---

## Key concepts (the short version)

- **Hero** — the central entity. Has a tier (`S`…`D`), a score, roles, lanes,
  specialities, skills, statistics snapshots, matchup relations and guides.
- **Tier** — `S`, `SS`, `A`, `B`, `C`, `D`. `previous_tier` lets the UI show movement arrows.
- **Relation** — a directed matchup edge: `counters`, `weak_against` or `synergies`,
  with a `weighted_score` used for ranking.
- **Statistic** — a pick/win/ban rate snapshot scoped by `(hero, rank, timeframe, captured_at)`.
- **PatchRelease / PatchChange** — patch metadata plus per-subject change records.
- **Contract / DTO** — the Zod-validated shape that crosses the app ↔ api-client boundary.

Full explanations live in [Architecture](./architecture.md) and [Data Model](./data-model.md).

---

## Troubleshooting

**`Cannot reach database server` / ECONNREFUSED 127.0.0.1:5432**
PostgreSQL is not running or is on another port. Check with
`docker compose ps` and `docker compose up -d postgres`. Confirm the port and
credentials in `.env` match `compose.yml` (it maps host `5432` → container `5432`).

**`Environment variable not found: DATABASE_URL`**
`.env` is missing or incomplete. Copy `.env.example` and fill in the values. Note that
`packages/db/src/client.ts` reads `DATABASE_URL` only — the `MLBB_DATABASE_*` variables
are for hosted/pooled setups.

**Prisma types are stale after a schema change**
Run `pnpm run prisma:generate`. The client is generated into
`packages/db/generated/client` (not `node_modules`), and `next.config.ts` transpiles
`@mlbb/db` explicitly.

**`@mlbb/db` import rejected by the boundary checker**
You imported the database package directly from `apps/web`. Go through
`@mlbb/api-client` instead — see [Development Guide → Dependency boundaries](./development-guide.md#dependency-boundaries).

**"client modules must import only @mlbb/api-client/contracts"**
A `"use client"` file imported the full `@mlbb/api-client` entry point. Import the
types from `@mlbb/api-client/contracts` and fetch data from a Server Component or a
route handler instead.

**Google sign-in button fails**
`AUTH_SECRET` is unset or `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` are missing. Auth is
optional for browsing; only the sign-in button needs it.

**`EADDRINUSE :3000`**
`pnpm --filter web dev` already running, or run `lsof -ti:3000 | xargs kill`.

**Type errors after pulling**
Generated artifacts are not committed. Run `pnpm install && pnpm run prisma:generate`.

---

## Next steps

- Understand the layers → [Architecture](./architecture.md)
- Call the API → [API Reference](./api-reference.md)
- Change the schema → [Data Model](./data-model.md)
- Contribute → [Development Guide](./development-guide.md)