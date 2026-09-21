# MLBB Hub

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/mlbbhub-white.png">
    <img src="apps/web/public/mlbbhub.png" alt="MLBB Hub Logo" width="280">
  </picture>

  <p>A comprehensive web application for Mobile Legends: Bang Bang players — hero tiers, counter picks, build guides, and meta analysis.</p>

  <p>
    <a href="https://mlbb-hub.vercel.app"><strong>Live Demo →</strong></a>
    <span> · </span>
    <a href="https://github.com/ehsanghaffar/mlbb-hub/issues">Report Bug</a>
    <span> · </span>
    <a href="https://github.com/ehsanghaffar/mlbb-hub/issues">Request Feature</a>
  </p>
</div>

---

## Overview

MLBB Hub is a modern, full-stack web application built for Mobile Legends: Bang Bang players. It provides real-time hero statistics, tier lists, counter-pick recommendations, build guides, and meta analysis — all powered by a robust data pipeline that syncs with official MLBB APIs.

**Key Highlights:**

- 🏆 **Live Tier Lists** — Auto-updated hero rankings by win rate, pick rate, and ban rate across all ranks
- ⚔️ **Counter Picks & Synergies** — Data-driven hero matchups and team composition recommendations
- 📖 **Build Guides** — Community-sourced builds with emblems, battle spells, and item progression
- 📊 **Meta Analysis** — Patch-by-patch breakdowns with statistics and trend visualization
- 🌐 **Multi-language** — Full Persian (RTL) support alongside English
- ⚡ **Real-time Data** — Automated synchronization via Vercel Cron Jobs and Redis caching

---

## Tech Stack

| Layer              | Technology                                    |
| ------------------ | --------------------------------------------- |
| **Framework**      | Next.js 16 (App Router), React 19             |
| **Language**       | TypeScript (strict mode)                      |
| **Styling**        | Tailwind CSS v4, CSS Variables                |
| **UI Components**  | Radix UI primitives, custom component library |
| **Database**       | PostgreSQL with Prisma ORM                    |
| **Caching**        | Redis (Upstash) with cache-first strategy     |
| **Authentication** | NextAuth v5 (Google OAuth)                    |
| **Scheduling**     | Vercel Cron Jobs (prod) / node-cron (dev)     |
| **Deployment**     | Vercel (Edge Functions)                       |
| **Analytics**      | Vercel Analytics                              |
| **Monorepo**       | Turborepo + pnpm workspaces                   |

---

## Project Structure

```
mlbb-hub/
├── apps/
│   └── web/                    # Next.js 16 frontend application
│       ├── src/
│       │   ├── app/            # App Router pages & API routes
│       │   ├── components/     # React components (hero, tier, blog, etc.)
│       │   ├── lib/            # Utilities, auth, scheduler
│       │   └── content/        # Blog posts (MDX with frontmatter)
│       ├── public/             # Static assets (images, icons, logos)
│       └── package.json
├── packages/
│   ├── db/                     # Prisma schema, client, and data actions
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Database models (Hero, Skill, Guide, etc.)
│   │   │   └── seed.ts         # Seed scripts for initial data
│   │   └── src/actions/        # Server actions for data fetching
│   ├── shared/                 # Shared types, utilities, blog logic
│   │   ├── src/
│   │   │   ├── types/          # TypeScript interfaces
│   │   │   ├── lib/            # Config, translation, blog helpers
│   │   │   └── hooks/          # Shared React hooks
│   ├── ui/                     # Reusable UI component library
│   │   └── src/components/     # Radix-based accessible components
│   ├── typescript-config/      # Shared TypeScript configurations
│   └── eslint-config/          # Shared ESLint configurations
├── turbo.json                  # Turborepo pipeline configuration
├── pnpm-workspace.yaml         # pnpm workspace definition
└── package.json                # Root scripts and devDependencies
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20.x
- **pnpm** ≥ 10.x (recommended) or npm/yarn
- **PostgreSQL** database (local or hosted)
- **Redis** instance (Upstash recommended for caching)

### Installation

```bash
# Clone the repository
git clone https://github.com/ehsanghaffar/mlbb-hub.git
cd mlbb-hub

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.development.local
# Edit .env.development.local with your credentials

# Generate Prisma client and run migrations
pnpm prisma:generate
pnpm prisma:migrate

# (Optional) Seed the database with initial data
pnpm prisma:seed

# Start development server
pnpm dev
```

The app will be available at `http://localhost:3000`.

### Environment Variables

| Variable                 | Description                                               | Required |
| ------------------------ | --------------------------------------------------------- | -------- |
| `DATABASE_URL`           | PostgreSQL connection string                              | Yes      |
| `AUTH_SECRET`            | NextAuth secret (generate with `openssl rand -base64 32`) | Yes      |
| `AUTH_GOOGLE_ID`         | Google OAuth client ID                                    | Yes      |
| `AUTH_GOOGLE_SECRET`     | Google OAuth client secret                                | Yes      |
| `RAPID_API_KEY`          | MLBB API key (RapidAPI)                                   | Yes      |
| `REDIS_URL`              | Redis connection string (Upstash)                         | Yes      |
| `CACHE_REFRESH_INTERVAL` | Cache TTL in seconds (default: 2592000 = 30 days)         | No       |
| `SCHEDULER_TYPE`         | `vercel` \| `node-cron` \| `auto` (default: auto)         | No       |

---

## Available Scripts

Run from the root directory:

```bash
# Development
pnpm dev              # Start all apps in dev mode
pnpm dev --filter=web # Start only the web app

# Building & Type Checking
pnpm build            # Build all packages
pnpm typecheck        # Type check all packages
pnpm lint             # Lint all packages

# Testing
pnpm test             # Run all tests
pnpm test:watch       # Watch mode
pnpm test:coverage    # Coverage report

# Database
pnpm prisma:generate  # Generate Prisma client
pnpm prisma:migrate   # Run migrations
pnpm prisma:studio    # Open Prisma Studio
pnpm prisma:seed      # Seed database
pnpm prisma:reset     # Reset database

# Utilities
pnpm clean            # Clean all build artifacts
pnpm format           # Format code with Prettier
```

---

## Features in Detail

### Hero Tier System

- **Tier Calculation**: Weighted algorithm combining win rate, pick rate, ban rate, and contest rate
- **Rank-Specific Data**: Separate statistics for each rank (Warrior → Mythic)
- **Historical Tracking**: Patch-by-patch tier changes with visual indicators

### Counter Pick Engine

- **Matchup Data**: Direct counters, weak against, and synergy relationships
- **Weighted Scoring**: Considers tier difference, win rate delta, and sample size
- **Dynamic Filtering**: Filter by role, lane, and speciality

### Build Guides

- **Community Guides**: User-submitted builds with upvote/downvote system
- **Emblem & Spell Recommendations**: Optimal emblem sets and battle spells per hero
- **Item Progression**: Early, core, and situational item paths

### Blog & Meta Analysis

- **MDX Support**: Rich content with custom components
- **Categories & Tags**: Organized by patch, hero, role, and strategy type
- **Persian Localization**: Full RTL support with Persian translations

### Data Pipeline

- **Automated Sync**: Vercel Cron Jobs fetch fresh data every 6 hours
- **Redis Caching**: Multi-layer cache with 30-day TTL
- **Patch Detection**: Automatic detection of new patch releases
- **Provenance Tracking**: Every data point traced to source API and timestamp

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy — Vercel auto-detects Next.js and configures build

**Required Vercel Settings:**

- Build Command: `pnpm build`
- Output Directory: `.next`
- Install Command: `pnpm install --frozen-lockfile`
- Enable **Vercel Cron Jobs** for scheduled data refresh

### Docker

```bash
# Build image
docker build -t mlbb-hub .

# Run container
docker run -p 3000:3000 --env-file .env.production mlbb-hub
```

---

## Contributing

Contributions are welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md) before submitting PRs.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting (`pnpm test && pnpm lint`)
5. Commit with conventional commits (`feat: add amazing feature`)
6. Push and open a Pull Request

---

## License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.

---

## Acknowledgments

- **Mobile Legends: Bang Bang** — For the amazing game and public APIs
- **RapidAPI** — For MLBB data endpoints
- **Vercel** — For hosting, Edge Functions, and Cron Jobs
- **Upstash** — For serverless Redis caching
- **Radix UI** — For accessible component primitives
- **shadcn/ui** — For component design inspiration

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/ehsanghaffar">Ein</a> for the MLBB community</sub>
</div>
