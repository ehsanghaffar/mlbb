import { Pool } from "pg"
import { attachDatabasePool } from "@vercel/functions"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/client/client.ts"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

// Explicit, conservative per-execution-context pool size for the `pg` driver.
// We deliberately override the `pg` default (10): on Vercel many Fluid Compute
// execution contexts can exist concurrently, so per-instance `max` must stay
// small to keep the combined pool size (instances × max) within the database's
// connection limits. 7 matches the application's peak single-request query
// concurrency — the home page's getContentStats() runs 7 Prisma queries via
// Promise.all() — so no existing workload is serialized, while staying below
// the `pg` default to bound connection pressure.
const POOL_MAX = 7

// The pooled/serverless connection URL documented in `.env.example` and
// docs/reference/environment.md. When set, MLBB_DATABASE_POSTGRES_URL routes runtime
// connections through the provider's connection pooler, which bounds the number
// of real connections opened against PostgreSQL. DATABASE_URL remains the
// fallback so local development keeps working against the local database.
function runtimeDatabaseUrl(): string {
  const url = process.env["MLBB_DATABASE_POSTGRES_URL"] || process.env["DATABASE_URL"]
  if (!url) {
    throw new Error(
      "Database connection URL is not configured. Set MLBB_DATABASE_POSTGRES_URL or DATABASE_URL in the environment (see .env.example) before querying the database."
    )
  }
  return url
}

function createClient(): PrismaClient {
  // Create one explicitly-bounded pg pool per execution context and hand it to
  // the adapter as an external pool (Prisma never ends it). Attaching it to
  // Vercel Fluid Compute releases idle connections before a function suspends,
  // preventing leaked connections from exhausting the database.
  const pool = new Pool({
    connectionString: runtimeDatabaseUrl(),
    max: POOL_MAX,
  })
  attachDatabasePool(pool)

  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

// Lazy singleton: importing @talkway/db must not throw when the connection URL
// is absent, so that `next build` can compile without a live database. The
// client (and its bounded pool) is created on first access (at request/query
// time) instead of at module load, and reused for the lifetime of the execution
// context via globalThis.
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    if (!globalForPrisma.prisma) {
      globalForPrisma.prisma = createClient()
    }
    const client = globalForPrisma.prisma
    const value = (client as unknown as Record<PropertyKey, unknown>)[prop]
    return typeof value === "function" ? value.bind(client) : value
  },
})