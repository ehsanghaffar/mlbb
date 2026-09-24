import { prisma, withDatabaseErrors } from "../client.ts";
import type {
  StatisticListQuery,
  StatisticRecord,
  StatisticScope,
} from "./types.ts";

export type {
  StatisticListQuery,
  StatisticRecord,
  StatisticScope,
} from "./types.ts";

const STATISTIC_DEFAULT_LIMIT = 50;
const STATISTIC_MAX_LIMIT = 200;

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
