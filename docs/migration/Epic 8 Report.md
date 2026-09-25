# Epic 8 Report

## S8.1 — Remove the direct web-to-db dependency

- Removed `@mlbb/db` from the web package dependency graph and refreshed the lockfile.
- Confirmed web source and tests contain no direct `@mlbb/db`, Prisma package, or generated-client imports.
- Kept `@mlbb/api-client` as web's only server-side database access path.
- Kept `@mlbb/api-client/contracts` as the client-safe contract entry point.

## S8.2 — Enforce dependency boundaries

- Added web ESLint restrictions for `@mlbb/db`, `@mlbb/db/*`, Prisma packages, and the bare `prisma` package.
- Restricted component imports of the api-client runtime entry while allowing `@mlbb/api-client/contracts`.
- Added `scripts/verify-boundaries.mjs` to validate web source/tests, package dependencies, approved DB exports, export resolution, stale files, and build configuration.
- Added Node tests covering allowed contracts imports and forbidden DB, Prisma, and client-runtime imports.
- Added root `check:boundaries` and `test:boundaries` commands and included them in root lint and test validation.
- Excluded generated web coverage output from ESLint so coverage can run before lint.

## S8.3 — Remove legacy actions and stale shared types

- Deleted the legacy DB server-action module and removed its package export.
- Confirmed no `"use server"` database query module remains.
- Removed the DB package's unused `@mlbb/shared` and `@vercel/functions` dependencies.
- Deleted unused shared database type exports and all duplicate files under `packages/shared/src/types`.
- Deleted the unused Prisma-shaped web fixture rather than introducing a second structural DTO copy.
- Preserved `packages/db/prisma/seed.ts` and database seed tooling.

## S8.4 — Finalize DB exports and build configuration

- Limited public DB exports to the approved error and query modules required by api-client and operational tooling.
- Removed the infrastructure-only client and legacy action exports.
- Added `@mlbb/db` to Next.js transpilation for transitive JIT source resolution.
- Made `@mlbb/web#build` depend explicitly on `@mlbb/db#build` so Prisma generation completes before Next starts.
- Changed Vercel to use the root `turbo run build` path, removing the duplicate direct Prisma-generation command.
- Verified every approved DB export resolves from the api-client package.

## Validation

- `pnpm install --frozen-lockfile` passed.
- Root lint and boundary verification passed; web lint reported zero warnings. Four existing UI unused-variable warnings remain non-failing and are outside E8.
- Root typecheck passed. Turbo emitted its existing non-failing missing-output warning for no-output typecheck tasks.
- Root tests passed: 5 boundary tests, 21 DB tests, 54 api-client tests, and 60 web tests.
- Coverage execution passed for DB, api-client, and web.
- Prisma schema validation passed.
- A forced clean build after deleting `packages/db/generated` passed with zero cached tasks; DB generation completed before the Next.js production build.
- Next.js generated the 32-page production route surface successfully.
- Final scans found no legacy action imports, shared database-type imports, direct web DB access, or public DB client export.

## Epic completion

- S8.1–S8.4 are complete.
- E9 integration and clean-install validation work was not started.
