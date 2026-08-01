import { config } from 'dotenv';
import path from 'node:path';
import { defineConfig } from 'prisma/config';

const repoRoot = path.resolve(__dirname, '../../');

config({ path: [
  path.join(repoRoot, '.env.development.local'),
  path.join(repoRoot, '.env.local'),
  path.join(repoRoot, '.env'),
] });

process.env.DATABASE_URL = process.env.MLBB_DATABASE_POSTGRES_URL
  ?? process.env.MLBB_DATABASE_PRISMA_DATABASE_URL
  ?? process.env.DATABASE_URL
  ?? '';

const databaseUrl = process.env.MLBB_DATABASE_POSTGRES_URL
  ?? process.env.MLBB_DATABASE_PRISMA_DATABASE_URL
  ?? process.env.DATABASE_URL
  ?? '';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  engine: 'classic',
  datasource: {
    url: databaseUrl,
  },
});
