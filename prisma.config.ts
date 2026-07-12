import 'dotenv/config'
import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ path: ['.env.development.local', '.env.local', '.env'] });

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