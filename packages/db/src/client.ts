import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated/client"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

const POOL_MAX = 7

function runtimeDatabaseUrl(): string {
  const url = process.env["MLBB_DATABASE_POSTGRES_URL"] || process.env["DATABASE_URL"] || "postgresql://postgres:postgres@localhost:5432/mlbb"
  if (!url) {
    throw new Error(
      "Database connection URL is not configured. Set MLBB_DATABASE_POSTGRES_URL or DATABASE_URL in the environment (see .env.example) before querying the database."
    )
  }
  return url
}



function createClient(): PrismaClient {
  const pool = new Pool({
    connectionString: runtimeDatabaseUrl(),
    max: POOL_MAX,
  })

  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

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