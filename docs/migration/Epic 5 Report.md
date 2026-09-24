# Epic 5 Report

## S5.1 — Transactional patch-snapshot mutation

- Added only the named `patchesApi.upsertSnapshot` mutation to the server-only runtime.
- Validated the complete strict snapshot before invoking persistence and converted ISO date strings to database `Date` values.
- Delegated the release/change write to the existing single database transaction and returned the canonical patch detail DTO.
- Preserved explicit `replaceChanges` behavior and translated database uniqueness conflicts to `ApiConflictError`.
- Exposed no generic create/update/delete methods and introduced no HTTP route or web import.
- Validation passed: 54 API-client tests with 96.42% statement coverage, 4 database patch-query tests, package/database lint and typecheck, workspace typecheck, Turbo execution, runtime-boundary smoke check, and the no-route scan.

## Epic completion

- S5.1 is complete.
- E6 server-rendering migration was not started.
