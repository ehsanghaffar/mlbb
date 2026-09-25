import { prisma, withDatabaseErrors } from "../client.ts";
import type {
  StatisticLeaderQuery,
  StatisticLeaderRecord,
  StatisticListQuery,
  StatisticRecord,
  StatisticScope,
} from "./types.ts";

export type {
  StatisticLeaderQuery,
  StatisticLeaderRecord,
  StatisticLeaderSort,
  StatisticListQuery,
  StatisticRecord,
  StatisticScope,
} from "./types.ts";

const STATISTIC_DEFAULT_LIMIT = 50;
const STATISTIC_MAX_LIMIT = 200;
const STATISTIC_LEADER_DEFAULT_LIMIT = 6;
const STATISTIC_LEADER_MAX_LIMIT = 20;

const statisticSelect = {
  id: true,
  hero_id: true,
  pick_rate: true,
  win_rate: true,
  ban_rate: true,
  rank_name: true,
  rank_id: true,
  timeframe_name: true,
  timeframe_id: true,
  created_at: true,
};

function normalizeLimit(value: number | undefined): number {
  if (value === undefined) return STATISTIC_DEFAULT_LIMIT;
  return Math.min(Math.max(Math.trunc(value), 1), STATISTIC_MAX_LIMIT);
}

export async function findLatestStatistic(
  scope: StatisticScope,
): Promise<StatisticRecord | null> {
  return withDatabaseErrors(() =>
    prisma.statistic.findFirst({
      where: {
        hero_id: scope.heroId,
        rank_id: scope.rankId,
        timeframe_id: scope.timeframeId,
      },
      select: statisticSelect,
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
    }),
  );
}

export async function listStatistics(
  input: StatisticListQuery,
): Promise<StatisticRecord[]> {
  const orderBy =
    input.sort === "created_at_asc"
      ? [{ created_at: "asc" as const }, { id: "asc" as const }]
      : [{ created_at: "desc" as const }, { id: "desc" as const }];

  return withDatabaseErrors(() =>
    prisma.statistic.findMany({
      where: {
        hero_id: input.heroId,
        rank_id: input.rankId,
        timeframe_id: input.timeframeId,
      },
      select: statisticSelect,
      orderBy,
      take: normalizeLimit(input.limit),
      ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
    }),
  );
}

export async function listStatisticLeaders(
  input: Omit<StatisticLeaderQuery, "limit"> & { limit?: number },
): Promise<StatisticLeaderRecord[]> {
  const limit = Math.min(
    Math.max(Math.trunc(input.limit ?? STATISTIC_LEADER_DEFAULT_LIMIT), 1),
    STATISTIC_LEADER_MAX_LIMIT,
  );
  if (input.sort === "win_rate_desc") {
    return withDatabaseErrors(
      () =>
        prisma.$queryRaw<StatisticLeaderRecord[]>`
        WITH latest AS (
          SELECT DISTINCT ON (s."hero_id")
            s."id",
            s."hero_id",
            s."pick_rate",
            s."win_rate",
            s."ban_rate",
            s."rank_name",
            s."rank_id",
            s."timeframe_name",
            s."timeframe_id",
            s."created_at",
            h."hero_name",
            h."img_src"
          FROM "Statistic" s
          INNER JOIN "Hero" h ON h."id" = s."hero_id"
          WHERE s."rank_id" = ${input.rankId}
            AND s."timeframe_id" = ${input.timeframeId}
          ORDER BY s."hero_id" ASC, s."created_at" DESC, s."id" DESC
        )
        SELECT *
        FROM latest
        ORDER BY latest."win_rate" DESC, latest."hero_name" ASC, latest."hero_id" ASC
        LIMIT ${limit}
      `,
    );
  }

  return withDatabaseErrors(
    () =>
      prisma.$queryRaw<StatisticLeaderRecord[]>`
      WITH latest AS (
        SELECT DISTINCT ON (s."hero_id")
          s."id",
          s."hero_id",
          s."pick_rate",
          s."win_rate",
          s."ban_rate",
          s."rank_name",
          s."rank_id",
          s."timeframe_name",
          s."timeframe_id",
          s."created_at",
          h."hero_name",
          h."img_src"
        FROM "Statistic" s
        INNER JOIN "Hero" h ON h."id" = s."hero_id"
        WHERE s."rank_id" = ${input.rankId}
          AND s."timeframe_id" = ${input.timeframeId}
        ORDER BY s."hero_id" ASC, s."created_at" DESC, s."id" DESC
      )
      SELECT *
      FROM latest
      ORDER BY latest."pick_rate" DESC, latest."hero_name" ASC, latest."hero_id" ASC
      LIMIT ${limit}
    `,
  );
}
