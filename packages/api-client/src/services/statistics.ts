import {
  findLatestStatistic,
  listStatisticLeaders,
  listStatistics,
} from "@mlbb/db/queries/statistics";
import type { Page } from "../contracts/common.ts";
import type {
  StatisticDto,
  StatisticLeaderDto,
  StatisticLeaderInput,
  StatisticLatestInput,
  StatisticListInput,
} from "../contracts/statistics.ts";
import {
  statisticLatestInputSchema,
  statisticLeaderInputSchema,
  statisticListInputSchema,
} from "../contracts/statistics.ts";
import { executeDatabaseOperation } from "../internal/execution.ts";
import {
  mapStatistic,
  mapStatisticLeader,
} from "../internal/mappers/statistics.ts";
import { createPage, decodeNumericCursor } from "../internal/pagination.ts";
import { parseInput } from "../internal/service.ts";

async function list(input: StatisticListInput): Promise<Page<StatisticDto>> {
  const parsedInput = parseInput(statisticListInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    listStatistics({
      ...parsedInput,
      cursor: decodeNumericCursor(parsedInput.cursor),
    }),
  );

  return createPage(records, parsedInput.limit, records.map(mapStatistic));
}

async function getLatest(
  input: StatisticLatestInput,
): Promise<StatisticDto | null> {
  const parsedInput = parseInput(statisticLatestInputSchema, input);
  const record = await executeDatabaseOperation(() =>
    findLatestStatistic({
      heroId: parsedInput.heroId,
      rankId: parsedInput.rankId,
      timeframeId: parsedInput.timeframeId,
    }),
  );

  return record ? mapStatistic(record) : null;
}

async function getLeaders(
  input: StatisticLeaderInput,
): Promise<StatisticLeaderDto[]> {
  const parsedInput = parseInput(statisticLeaderInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    listStatisticLeaders({
      rankId: parsedInput.rankId,
      timeframeId: parsedInput.timeframeId,
      sort:
        parsedInput.metric === "pick_rate" ? "pick_rate_desc" : "win_rate_desc",
      limit: parsedInput.limit,
    }),
  );

  return records.map(mapStatisticLeader);
}

export const statisticsApi = {
  list,
  getLatest,
  getLeaders,
} as const;
