import { describe, expect, it } from "@jest/globals"
import {
  getPrismaDatabaseUrl,
  getRuntimeDatabaseUrl,
} from "../src/database-url.ts"

const pooledUrl = "postgresql://pooled.example.test/mlbb"
const prismaUrl = "prisma://accelerate.example.test/mlbb"
const fallbackUrl = "postgresql://localhost:5432/mlbb"

describe("getRuntimeDatabaseUrl", () => {
  it("prefers the pooled PostgreSQL URL", () => {
    expect(
      getRuntimeDatabaseUrl({
        MLBB_DATABASE_POSTGRES_URL: pooledUrl,
        DATABASE_URL: fallbackUrl,
      }),
    ).toBe(pooledUrl)
  })

  it("uses DATABASE_URL when the pooled URL is absent", () => {
    expect(
      getRuntimeDatabaseUrl({
        DATABASE_URL: fallbackUrl,
      }),
    ).toBe(fallbackUrl)
  })

  it("does not use the Prisma CLI-only URL", () => {
    expect(
      getRuntimeDatabaseUrl({
        MLBB_DATABASE_PRISMA_DATABASE_URL: prismaUrl,
        DATABASE_URL: fallbackUrl,
      }),
    ).toBe(fallbackUrl)
  })

  it("throws when no runtime URL is configured", () => {
    expect(() => getRuntimeDatabaseUrl({})).toThrow(
      "Database connection URL is not configured",
    )
  })
})

describe("getPrismaDatabaseUrl", () => {
  it("prefers the pooled PostgreSQL URL", () => {
    expect(
      getPrismaDatabaseUrl({
        MLBB_DATABASE_POSTGRES_URL: pooledUrl,
        MLBB_DATABASE_PRISMA_DATABASE_URL: prismaUrl,
        DATABASE_URL: fallbackUrl,
      }),
    ).toBe(pooledUrl)
  })

  it("uses the Prisma CLI URL when the pooled URL is absent", () => {
    expect(
      getPrismaDatabaseUrl({
        MLBB_DATABASE_PRISMA_DATABASE_URL: prismaUrl,
        DATABASE_URL: fallbackUrl,
      }),
    ).toBe(prismaUrl)
  })

  it("falls back to DATABASE_URL", () => {
    expect(
      getPrismaDatabaseUrl({
        DATABASE_URL: fallbackUrl,
      }),
    ).toBe(fallbackUrl)
  })

  it("returns an empty URL when no CLI connection is configured", () => {
    expect(getPrismaDatabaseUrl({})).toBe("")
  })
})
