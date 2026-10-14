# MLBB Hub — Codebase Documentation

Welcome. This folder is the reference documentation for the **MLBB Hub** monorepo: a
Persian-language (RTL) web application about *Mobile Legends: Bang Bang* — hero tier
lists, hero profiles, counter picks, emblems, items, patch notes and a blog.

If you are new here, read the docs in this order.

| # | Document | Read it when you want to… |
|---|----------|--------------------------|
| 1 | [Getting Started](./getting-started.md) | Get the project running locally in under 10 minutes |
| 2 | [Architecture](./architecture.md) | Understand how the monorepo is laid out and why |
| 3 | [API Reference](./api-reference.md) | Call or add an HTTP endpoint under `/api` |
| 4 | [Data Model](./data-model.md) | Work with the PostgreSQL schema, queries and seeding |
| 5 | [Development Guide](./development-guide.md) | Follow conventions, testing and boundary rules |

Supporting material:

- [`analysis/`](./analysis) — short machine-generated notes (dependencies, patterns,
  TypeScript config). Historical; the documents above supersede them.
- [`analysis/structure-analysis.md`](./analysis/structure-analysis.md) — a raw file-tree dump.

---

## The 60-second version

MLBB Hub is a **pnpm + Turborepo monorepo** with one Next.js app and five workspace packages.

```
Browser  ──►  Next.js app (apps/web)
                   │  page / server component  ──►  @mlbb/api-client  ──►  @mlbb/db  ──►  PostgreSQL
                   │  API route handler         ──►  @mlbb/api-client  ──►  @mlbb/db  ──►  PostgreSQL
                   └──  @mlbb/ui + @mlbb/shared (React, styling, blog, i18n helpers)
```

Two rules explain most of the codebase:

1. **The web app never talks to the database.** It only imports `@mlbb/api-client`.
   This is enforced automatically by `pnpm run check:boundaries`.
2. **Client components never import `@mlbb/api-client`** — only the type-safe
   `@mlbb/api-client/contracts` subpath, so no server code leaks into the browser bundle.

Everything else follows from those two rules.

---

## Document map by task

| I want to… | Go to |
|------------|-------|
| Run the app for the first time | [Getting Started → Quick Start](./getting-started.md#quick-start) |
| Fix "database is not reachable" | [Getting Started → Troubleshooting](./getting-started.md#troubleshooting) |
| Add a new page | [Architecture → Pages](./architecture.md#pages-app-router) |
| Add a new API endpoint | [API Reference → Adding an endpoint](./api-reference.md#adding-a-new-endpoint) |
| Add a new hero field | [Data Model → Adding a field](./data-model.md#adding-a-field-to-a-hero) |
| Add a new DB column | [Data Model → Migrations](./data-model.md#migrations) |
| Understand pagination / cursors | [API Reference → Pagination](./api-reference.md#pagination) |
| Understand error handling | [API Reference → Error envelope](./api-reference.md#error-envelope) |
| Write tests | [Development Guide → Testing](./development-guide.md#testing) |
| Understand the boundary checker | [Development Guide → Dependency boundaries](./development-guide.md#dependency-boundaries) |

---

## Conventions at a glance

- **Package manager:** pnpm (workspace protocol, e.g. `@mlbb/db": "workspace:*"`).
- **Language:** TypeScript, `strict` + `noUncheckedIndexedAccess` everywhere.
- **UI:** React Server Components by default; `"use client"` only where interactivity is needed.
- **Styling:** Tailwind CSS v4 + shadcn/ui-style components living in `packages/ui`.
- **Validation:** Zod schemas in `@mlbb/api-client/contracts`, shared by routes and services.
- **Content:** blog posts are Markdown files with frontmatter in `apps/web/content/blog`.
- **Language of the product:** Persian, RTL. Code, identifiers and these docs are English.

---

*Documentation generated 2026-10-14 against commit-era sources in this repository.
If code and docs disagree, the code wins — please fix the doc in the same PR.*