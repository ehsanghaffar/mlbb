import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { prisma } from "../src/client.ts";
import {
  findLatestStatistic,
  listStatisticLeaders,
  listStatistics,
} from "../src/queries/statistics.ts";

jest.mock("../src/client.ts", () => ({
  prisma: {
    statistic: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
  },
  withDatabaseErrors: (operation: () => Promise<unknown>) => operation(),
}));

const statisticFindFirst = prisma.statistic.findFirst as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const statisticFindMany = prisma.statistic.findMany as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const queryRaw = prisma.$queryRaw as unknown as jest.Mock<
  (query: unknown, ...values: unknown[]) => Promise<unknown>
>;

beforeEach(() => {
  jest.clearAllMocks();
  statisticFindFirst.mockResolvedValue(null);
  statisticFindMany.mockResolvedValue([]);
  queryRaw.mockResolvedValue([]);
});

describe("statistic queries", () => {
  it("requires an explicit hero, rank, and timeframe for latest reads", async () => {
    await findLatestStatistic({ heroId: 1, rankId: 2, timeframeId: 3 });

    expect(statisticFindFirst).toHaveBeenCalledWith({
      where: { hero_id: 1, rank_id: 2, timeframe_id: 3 },
      select: {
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
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
    });
  });

  it("uses stable ordering and a cursor for scoped lists", async () => {
    await listStatistics({
      heroId: 1,
      rankId: 2,
      timeframeId: 3,
      sort: "created_at_asc",
      cursor: { id: 10 },
      limit: 25,
    });

    expect(statisticFindMany).toHaveBeenCalledWith({
      where: { hero_id: 1, rank_id: 2, timeframe_id: 3 },
      select: {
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
      },
      orderBy: [{ created_at: "asc" }, { id: "asc" }],
      take: 25,
      cursor: { id: 10 },
      skip: 1,
    });
  });

  it("returns one bounded latest-per-hero leaderboard query", async () => {
    const rows = [
      {
        id: 1,
        hero_id: 1,
        hero_name: "Miya",
        img_src: "/miya.png",
        pick_rate: 30,
        win_rate: 60,
        ban_rate: 10,
        rank_name: "ALL",
        rank_id: 2,
        timeframe_name: "Past 7 days",
        timeframe_id: 3,
        created_at: new Date("2026-01-01T00:00:00.000Z"),
      },
    ];
    queryRaw.mockResolvedValue(rows);

    await expect(
      listStatisticLeaders({
        rankId: 2,
        timeframeId: 3,
        sort: "pick_rate_desc",
        limit: 6,
      }),
    ).resolves.toEqual(rows);
    expect(queryRaw).toHaveBeenCalledTimes(1);

    const [queryText, ...values] = queryRaw.mock.calls[0] ?? [];
    const sql = Array.isArray(queryText)
      ? queryText.join("?")
      : String(queryText);
    expect(sql).toContain("DISTINCT ON");
    expect(sql).toContain("pick_rate");
    expect(values).toEqual([2, 3, 6]);
  });
});
