# PostgreSQL Query Plan Review

The plans were captured against the disposable `mlbb_test` database after applying all six Prisma migrations with PostgreSQL 16. The fixture rows were intentionally absent for plan capture so the observed access paths were not influenced by the small fixture set.

## Observed paths

- Hero name search and score ordering used a sequential scan on `Hero` followed by a sort. No case-insensitive name or score-order index exists.
- Hero relation matchups used `Relation_hero_id_related_hero_id_type_key` after a sequential owner-name lookup on `Hero`.
- Emblem name ordering used a sequential scan followed by a sort.
- Item category filtering used a sequential scan followed by an id sort.
- Patch release filtering used `PatchChange_patch_release_id_subject_identifier_key`, followed by the requested change sort.
- Scoped statistic latest-per-hero queries used `Statistic_hero_id_timeframe_id_rank_id_created_at_key` with an incremental sort.

## Decision

No new index is added in E9. The current migration indexes cover the transactional patch and scoped statistic paths. The sequential scans are expected for the small catalog tables and preserve the current migration's low write complexity. Re-evaluate hero search, relation owner lookup, emblem ordering, and item category filters with production-scale cardinalities and query statistics before adding indexes.

The disposable service lifecycle is reproducible with `pnpm test:integration`; the runner applies migrations, runs both integration suites, verifies schema recreation, and removes the service afterward. The plan statements above can be rerun against that service with `EXPLAIN (ANALYZE, BUFFERS)`.
