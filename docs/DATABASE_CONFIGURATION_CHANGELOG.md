# Database Configuration Changelog

## Summary

The application has been updated to use the Vercel Postgres connection variables for Prisma instead of relying on the generic local database variable.

## What changed

- Prisma now reads the connection string from `MLBB_DATABASE_POSTGRES_URL` by default.
- The Prisma config also falls back to `MLBB_DATABASE_PRISMA_DATABASE_URL` and `DATABASE_URL` for compatibility.
- The Prisma schema source was updated to use the configured Postgres connection.
- The example environment file now documents the preferred Vercel Postgres variable names.

## Files updated

- `prisma/schema.prisma`
- `prisma.config.ts`
- `.env.example`

## Verification

The following checks were run successfully:

- `pnpm jest tests/__tests__/app/api/own/route.test.ts --runInBand`
- `NODE_ENV=production npx prisma migrate deploy`
