# Epic 3 Report

## S3.1 — Package and import boundaries

- Created `@mlbb/api-client` with TypeScript, ESLint, and workspace configuration.
- Added only `.` and `./contracts` package exports.
- Made the runtime entry server-only while keeping the contracts entry client-safe.
- Added approved runtime dependencies: `@mlbb/db`, `server-only`, and `zod`.
- Validation passed: package typecheck, lint, contracts import, and rejection of a client-style runtime import.

## S3.2 — Contracts and validation

- Added canonical client-safe DTOs for heroes, statistics, home, emblems, items, and patches.
- Added bounded cursor/list inputs, 50-name batch validation, and allowlisted roles, lanes, tiers, sorts, and relation types.
- Kept all date-bearing DTO fields as ISO strings and separated tolerant read schemas from strict mutation schemas.
- Validation passed: package typecheck, lint, client-safe import scan, and Zod checks for limits, filters, sorts, batch size, and mutation strictness.

## S3.3 — Runtime primitives and tests

- Added opaque base64url cursor encoding/decoding with canonical and size validation.
- Added public validation, not-found, conflict, and data-access errors with safe database translation.
- Added tolerant JSON, emblem, date, patch, hero, statistic, and catalog mappers plus strict JSON write validation.
- Added Node/Jest configuration and package-specific Turbo wiring that depends on `@mlbb/db#build` without an api-client build.
- Validation passed: 15 tests, 90.45% statement coverage, typecheck, lint, and Turbo dependency verification.

## Epic completion

- S3.1–S3.3 are complete.
- No Epic 4 service implementation was pulled into this epic.
- Final validation passed package typecheck/lint/tests/coverage, the real Turbo db-build dependency path, workspace typecheck, and both import-boundary smoke checks.
