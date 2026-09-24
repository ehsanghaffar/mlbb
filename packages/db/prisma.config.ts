import "dotenv/config";
import { defineConfig, env } from "prisma/config";
import { loadEnvFile } from "node:process";

try {
  loadEnvFile("../../.env");
} catch (error) {
  console.warn("Could not load .env file:", error);
}

const DATABASE_URL = env("DATABASE_URL") || process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: DATABASE_URL,
  },
});
