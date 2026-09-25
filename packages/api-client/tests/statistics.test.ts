import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import {
  findLatestStatistic,
  listStatisticLeaders,
  listStatistics,
} from "@mlbb/db/queries/statistics";
import type {
  StatisticLeaderRecord,
  StatisticRecord,
} from "@mlbb/db/queries/statistics";
import { ApiValidationError } from "../src/internal/errors.ts";
import { encodeCursor } from "../src/internal/cursor.ts";
import { statisticsApi } from "../src/services/statistics.ts";

jest.mock("@mlbb/db/queries/statistics", () => ({
  findLatestStatistic: jest.fn(),
  listStatisticLeaders: jest.fn(),
  listStatistics: jest.fn(),
}));

const latestMock = jest.mocked(findLatestStatistic);
const listMock = jest.mocked(listStatistics);
const leadersMock = jest.mocked(listStatisticLeaders);

const statistic: StatisticRecord = {
  id: 1,
  hero_id: 2,
  pick_rate: 30,
  win_rate: 60,
  ban_rate: 10,
  rank_name: "ALL",
  rank_id: 1,
  timeframe_name: "Past 7 days",
  timeframe_id: 1,
  created_at: new Date("2026-01-01T00:00:00.000Z"),
};

const leader: StatisticLeaderRecord = {
  ...statistic,
  hero_name: "Miya",
  img_src: "/miya.png",
};

beforeEach(() => {
  jest.resetAllMocks();
  latestMock.mockResolvedValue(null);
  listMock.mockResolvedValue([]);
  leadersMock.mockResolvedValue([]);
});

describe("statisticsApi", () => {
  it("requires explicit statistic scope", async () => {
    await expect(
      statisticsApi.list({ heroId: 1, rankId: 2 } as never),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(listMock).not.toHaveBeenCalled();
  });

  it("maps a stable statistic page", async () => {
    listMock.mockResolvedValue([
      statistic,
      { ...statistic, id: 2, hero_id: 3 },
    ]);

    const result = await statisticsApi.list({
      heroId: 2,
      rankId: 1,
      timeframeId: 1,
      sort: "created_at_asc",
      cursor: encodeCursor({ id: 10 }),
      limit: 2,
    });

    expect(listMock).toHaveBeenCalledWith({
      heroId: 2,
      rankId: 1,
      timeframeId: 1,
      sort: "created_at_asc",
      cursor: { id: 10 },
      limit: 2,
    });
    expect(result.items[0]).toEqual({
      hero_id: 2,
      pick_rate: 30,
      win_rate: 60,
      ban_rate: 10,
      rank_name: "ALL",
      rank_id: 1,
      timeframe_name: "Past 7 days",
      timeframe_id: 1,
      created_at: "2026-01-01T00:00:00.000Z",
    });
    expect(result.nextCursor).toBe(encodeCursor({ id: 2 }));
  });

  it("maps latest statistics or returns null", async () => {
    latestMock.mockResolvedValue(statistic);

    await expect(
      statisticsApi.getLatest({ heroId: 2, rankId: 1, timeframeId: 1 }),
    ).resolves.toMatchObject({ hero_id: 2, created_at: expect.any(String) });
  });

  it("reads bounded scoped leaderboards", async () => {
    leadersMock.mockResolvedValue([leader]);

    const result = await statisticsApi.getLeaders({
      rankId: 1,
      timeframeId: 1,
      metric: "win_rate",
      limit: 6,
    });

    expect(leadersMock).toHaveBeenCalledWith({
      rankId: 1,
      timeframeId: 1,
      sort: "win_rate_desc",
      limit: 6,
    });
    expect(result[0]).toEqual({
      hero_id: 2,
      hero_name: "Miya",
      img_src: "/miya.png",
      pick_rate: 30,
      win_rate: 60,
    });
  });
});
