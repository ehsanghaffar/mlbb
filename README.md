# MLBB Hub

A comprehensive web application for Mobile Legends: Bang Bang players, featuring hero guides, tier lists, counter picks, item builds, and strategic tools to improve your gameplay.

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?logo=prisma)](https://www.prisma.io/)
[![Turborepo](https://img.shields.io/badge/Turborepo-2.5-EF4444?logo=turborepo)](https://turbo.build/)

## ✨ Features

- **🏆 Hero Tier List**: Stay up-to-date with current meta rankings (SS, S, A, B, C tiers) with detailed hero information
- **🎯 Counter Picks**: Get intelligent hero recommendations to counter your opponent's picks
- **📊 Hero Statistics**: View detailed performance metrics including win rates and pick rates
- **🛡️ Item Builds**: Explore optimized item builds for each hero
- **🤝 Hero Synergy**: Discover which heroes work best together for team compositions
- **⚔️ Matchup Prediction**: Analyze team compositions and predict match outcomes
- **📝 Blog & Guides**: Markdown-based guides with structured data for SEO
- **🌙 Dark Mode Support**: Built-in theme switching with next-themes
- **📱 Responsive Design**: Fully responsive layout optimized for all devices
- **🌐 Persian Language Support**: UI fully supports Persian (Farsi) language with RTL

## 🏗️ Project Structure

```text
.
├── apps/
│   └── web/                        # Next.js 16 web application
│       ├── src/
│       │   ├── app/               # App Router pages & API routes
│       │   │   ├── api/           # REST endpoints (mlbb, own, cron)
│       │   │   ├── blog/          # Blog list & article pages
│       │   │   ├── (public)/      # Hero tier & hero detail pages
│       │   │   └── ...            # Layout, home, sitemap, robots
│       │   ├── components/        # Page-level React components
│       │   └── lib/               # App-specific utilities (auth, scheduler)
│       ├── content/blog/          # Markdown blog posts
│       ├── public/                # Static assets (images, icons)
│       └── tests/                 # Jest unit tests
├── packages/
│   ├── db/                        # @mlbb/db — Prisma schema, client & data actions
│   │   ├── prisma/               # Schema, migrations, seed, initial data
│   │   └── src/                  # Generated client, mlbb-io / own-api / parse-bot actions
│   ├── shared/                    # @mlbb/shared — types, utils, blog helpers, RTL hooks
│   ├── ui/                        # @mlbb/ui — shadcn/ui-style component library
│   ├── eslint-config/             # @mlbb/eslint-config — shared ESLint presets
│   ├── typescript-config/         # @mlbb/typescript-config — shared tsconfigs
│   └── tailwind-config/           # @mlbb/tailwind-config — global CSS design tokens
├── docs/                          # Architecture & content documentation
├── turbo.json                     # Turborepo task pipeline
├── pnpm-workspace.yaml            # Workspace package globs
└── package.json                   # Root scripts & workspace orchestration
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20.x or higher
- **pnpm** 9.x (package manager)

### Installation

1. **Install dependencies**

```bash
pnpm install
```

2. **Set up environment variables**

Copy `.env.example` to `.env` and fill in the required values:

```bash
cp .env.example .env
```

Required variables:

| Variable | Description |
| --- | --- |
| `MLBB_DATABASE_POSTGRES_URL` | PostgreSQL connection string used by Prisma |
| `PARSE_MLBB_API_BASE_URL` | Parse.bot scraper base URL |
| `PARSE_API_KEY` | Parse.bot API key |
| `AUTH_SECRET` | NextAuth secret |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google OAuth credentials (optional) |

> The `.env` files live at the **repository root**. The `@mlbb/db` package resolves and loads them automatically for both the Prisma CLI and the generated client, so no per-package env setup is needed.

3. **Set up the database**

```bash
# Generate the Prisma client
pnpm prisma:generate

# Run migrations
pnpm prisma:migrate

# Seed initial hero/item/emblem data
pnpm prisma:seed
```

4. **Run the development server**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## 📜 Available Scripts

### Workspace (run from the repository root)

| Command | Description |
| --- | --- |
| `pnpm dev` | Run all workspace dev servers |
| `pnpm build` | Build all packages and apps |
| `pnpm start` | Start production servers |
| `pnpm lint` | Lint all workspace packages |
| `pnpm typecheck` | Type-check all workspace packages |
| `pnpm test` | Run all tests |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm test:coverage` | Run tests with coverage |
| `pnpm format` | Format code with Prettier |
| `pnpm clean` | Clean build artifacts |

### Database

| Command | Description |
| --- | --- |
| `pnpm prisma:generate` | Generate the Prisma client |
| `pnpm prisma:migrate` | Apply migrations in development |
| `pnpm prisma:studio` | Open Prisma Studio |
| `pnpm prisma:seed` | Seed the database from `initial-data/` |
| `pnpm prisma:reset` | Reset the database and re-apply migrations |

### Scoped (run within a package)

```bash
pnpm --filter @mlbb/web dev      # Web app only
pnpm --filter @mlbb/db db:studio # Prisma Studio
```

## 🗄️ Database

- **PostgreSQL** via Prisma ORM (6.x)
- Schema lives in `packages/db/prisma/schema.prisma`
- Migrations tracked under `packages/db/prisma/migrations/`
- Seed data sourced from `packages/db/prisma/initial-data/`
- Models: `Hero`, `Statistic`, `Relation`, `Skill`, `Item`, `Emblem`

### Client Usage

```typescript
import prisma from "@mlbb/db/client"

const heroes = await prisma.hero.findMany()
```

## 🔌 API Integration

The data layer (`@mlbb/db`) fetches from two sources with a database fallback:

- **Parse.bot API** — hero tier lists, statistics, and hero overviews via the scraper API
- **PostgreSQL** — local database containing seeded hero/item/emblem data

Data is refreshed on demand and stored in PostgreSQL; there is no external cache layer. The `refresh-*` functions fetch from Parse and fall back to the database on failure.

### API Routes

| Route | Source | Description |
| --- | --- | --- |
| `/api/mlbb/heroes-batch` | Database | Batch hero data |
| `/api/mlbb/heroes/[hero]` | Database | Single hero details |
| `/api/mlbb/home` | Database | Homepage dashboard data |
| `/api/mlbb/tier` | Database | Tier list data |
| `/api/own/heroes-batch` | Database | Batch heroes from DB |
| `/api/own/heroes/[hero]` | Database | Single hero from DB |
| `/api/own/home` | Database | Homepage data from DB |
| `/api/own/tier` | Database | Tier list from DB |
| `/api/cron/refresh-*` | Parse API | Scheduled data refresh jobs |

## 🧪 Testing

```bash
# All tests (root)
pnpm test

# Web app tests only
pnpm --filter @mlbb/web test

# A single test file
pnpm --filter @mlbb/web test path/to/test.test.tsx
```

Jest with jsdom and Testing Library. Mock files live in `apps/web/tests/__mocks__/`.

## 🛠️ Technology Stack

### Core Framework

- **Next.js 16** — React framework with App Router
- **React 19.2** — UI library
- **TypeScript 5** — Type-safe JavaScript

### Database

- **Prisma 6** — Next-generation ORM
- **PostgreSQL** — Hosted relational database

### Styling

- **Tailwind CSS 4** — Utility-first CSS framework
- **Radix UI** — Headless UI primitives
- **shadcn/ui** — Component patterns

### Tooling

- **Turborepo** — Monorepo build orchestration & caching
- **pnpm** — Workspace package manager
- **Jest** — Unit testing
- **ESLint** — Linting

## 📚 Documentation

- `docs/BLOG_CONTENT_GUIDE.md` — Authoring blog posts
- `docs/CACHING_STRATEGY.md` — Data caching notes
- `docs/DATABASE_CONFIGURATION_CHANGELOG.md` — DB config history
- `docs/plans/` — Feature planning docs
- `AGENTS.md` — Development guide for agentic coding

## 🤝 Support

For questions or issues:

- **Email**: <ghafari.5000@gmail.com>
- **GitHub**: [@ehsanghaffar](https://github.com/ehsanghaffar)

## 👨‍💻 Author

### Ehsan Ghaffar

- Email: <ghafari.5000@gmail.com>
- GitHub: [@ehsanghaffar](https://github.com/ehsanghaffar)

## 🔗 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Mobile Legends: Bang Bang Official Site](https://m.mobilelegends.com)
