# MLBB Hub

<div align="center">
  <img src="apps/web/public/mlbbhub.png" alt="MLBB Hub" width="180">

  <p><strong>مرجع فارسی Mobile Legends: Bang Bang</strong></p>
  <p>
    <a href="https://mlbbhub.ir">Website</a> ·
    <a href="docs/README.md">Documentation</a> ·
    <a href="docs/getting-started.md">Getting Started</a>
  </p>
</div>

MLBB Hub is a Persian-language, RTL web application for exploring Mobile Legends
heroes, tiers, statistics, counter picks, emblems, guides, and AI-assisted
gameplay questions.

## Features

- Hero tier rankings with previous-tier movement and scoring
- Searchable hero directory with role, lane, tier, and score filters
- Detailed hero profiles with skills, stats, builds, guides, and matchup data
- Counter-pick recommendations for hero matchups
- Emblem and item data, patch metadata, and ranked statistics
- Persian blog and strategy guides with Markdown frontmatter
- MLBB-focused AI chat backed by an OpenAI-compatible Chat Completions API
- SEO metadata, structured data, sitemap, robots, and `llms.txt`

## Tech Stack

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS v4 and Radix UI components
- pnpm workspaces and Turborepo
- Prisma 7 and PostgreSQL
- NextAuth v5
- Zod and Jest
- Vercel Analytics

## Monorepo

```text
apps/web                  Next.js web application
packages/api-client       Typed server services and Zod API contracts
packages/db               Prisma schema, migrations, seed data, and queries
packages/shared           Blog utilities, translation, config, and shared hooks
packages/ui               Shared Radix/Tailwind component library
packages/eslint-config    Shared ESLint configuration
packages/typescript-config Shared TypeScript configuration
docs/                     Architecture and development documentation
scripts/                  Boundary, integration, and preview smoke checks
```

The web app does not import `@mlbb/db` directly. It goes through
`@mlbb/api-client`, and client components can import contracts only.
`pnpm lint` runs the architecture boundary check automatically.

## Quick Start

Requirements:

- Node.js 20+
- pnpm 12+
- Docker with Docker Compose

```bash
pnpm install
cp .env.example .env

# Update the database and authentication values in .env.
docker compose up -d postgres

pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
pnpm dev
```

Open <http://localhost:3000>.

For a full setup walkthrough, environment variable reference, and troubleshooting,
see [Getting Started](docs/getting-started.md).

## Environment

Copy `.env.example` and configure the variables required for your environment.
Database variables are the minimum for normal local development:

```dotenv
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mlbb?schema=public"
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mlbb
AUTH_SECRET="<generate-a-random-secret>"
```

Google sign-in is optional. AI chat is enabled only when
`AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL` are set.

```dotenv
AI_BASE_URL="https://api.example.com/v1"
AI_API_KEY="<server-only-api-key>"
AI_MODEL="<chat-model-id>"
```

> [!IMPORTANT]
> Never commit real credentials. `.env`, `.env.local`, and `.env.development.local`
> are ignored by Git.

## Development Commands

```bash
pnpm dev                    # Start the Next.js development server
pnpm build                  # Build the monorepo through Turborepo
pnpm start                  # Start built workspace applications
pnpm lint                   # Check boundaries and run package linters
pnpm typecheck              # Run TypeScript checks
pnpm test                   # Run unit tests and boundary tests
pnpm test:coverage          # Generate coverage reports
pnpm test:integration       # Run integration tests with a throwaway database
pnpm smoke:preview          # Smoke-test a production preview build
```

Database commands:

```bash
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
pnpm prisma:studio
pnpm prisma:reset
```

## Public Routes

| Route | Purpose |
|---|---|
| `/` | Meta summary, rankings, tools, and recent guides |
| `/hero-tier` | Tier list and hero movement |
| `/heroes` | Searchable hero directory |
| `/heroes/[hero_name]` | Hero profile, skills, stats, and matchups |
| `/counter-pick` | Counter-pick explorer |
| `/emblem` | Emblems and attributes |
| `/ai-chat` | MLBB assistant |
| `/blog` | Persian guides and analysis |

Public HTTP API documentation is available in [API Reference](docs/api-reference.md).

## Architecture Notes

- Server Components and route handlers access data through `@mlbb/api-client`.
- Browser components use `@mlbb/api-client/contracts` for type-safe request/response shapes.
- API routes expose Zod-validated, consistent success and error envelopes.
- The Prisma seed imports checked-in JSON datasets; it does not require a live upstream fetch.
- Unit and integration tests keep database mutations isolated from the development database.

See [Architecture](docs/architecture.md) and [Development Guide](docs/development-guide.md)
for package boundaries and implementation conventions.
