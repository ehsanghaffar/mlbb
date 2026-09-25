import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/client/client.ts";

export { withDatabaseErrors } from "./errors.ts";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const POOL_MAX = 7;

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: connectionString,
  max: POOL_MAX,
});

const adapter = new PrismaPg(pool, { disposeExternalPool: true });

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
