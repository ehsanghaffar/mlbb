import { config } from 'dotenv';
import path from 'node:path';
import { defineConfig } from 'prisma/config';
import { getPrismaDatabaseUrl } from './src/database-url.ts';

const repoRoot = path.resolve(__dirname, '../../');

config({ path: [
  path.join(repoRoot, '.env.development.local'),
  path.join(repoRoot, '.env.local'),
  path.join(repoRoot, '.env'),
] });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: getPrismaDatabaseUrl(),
  },
});
