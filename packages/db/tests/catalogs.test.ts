import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { prisma } from "../src/client.ts";
import * as emblems from "../src/queries/emblems.ts";
import * as items from "../src/queries/items.ts";
import * as statistics from "../src/queries/statistics.ts";

jest.mock("../src/client.ts", () => ({
  prisma: {
    statistic: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    emblem: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    item: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  },
  withDatabaseErrors: (operation: () => Promise<unknown>) => operation(),
}));

const mockStatisticFindFirst = prisma.statistic
  .findFirst as unknown as jest.Mock<(query: unknown) => Promise<unknown>>;
const mockStatisticFindMany = prisma.statistic.findMany as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockEmblemFindMany = prisma.emblem.findMany as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockEmblemFindUnique = prisma.emblem.findUnique as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockItemFindMany = prisma.item.findMany as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockItemFindUnique = prisma.item.findUnique as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;

beforeEach(() => {
  jest.clearAllMocks();
  mockStatisticFindFirst.mockResolvedValue(null);
  mockStatisticFindMany.mockResolvedValue([]);
  mockEmblemFindMany.mockResolvedValue([]);
  mockEmblemFindUnique.mockResolvedValue(null);
  mockItemFindMany.mockResolvedValue([]);
  mockItemFindUnique.mockResolvedValue(null);
});

describe("catalog queries", () => {
  it("requires an explicit statistic scope", async () => {
    await statistics.findLatestStatistic({
      heroId: 1,
      rankId: 2,
      timeframeId: 3,
    });

    expect(mockStatisticFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { hero_id: 1, rank_id: 2, timeframe_id: 3 },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
      }),
    );
  });

  it("paginates scoped statistics with stable ordering", async () => {
    await statistics.listStatistics({
      heroId: 1,
      rankId: 2,
      timeframeId: 3,
      cursor: { id: 9 },
      limit: 20,
    });

    expect(mockStatisticFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { hero_id: 1, rank_id: 2, timeframe_id: 3 },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        cursor: { id: 9 },
        skip: 1,
        take: 20,
      }),
    );
  });

  it("orders emblems by name and id", async () => {
    await emblems.listEmblems({
      search: "Tank",
      sort: "name_desc",
      cursor: { id: 4 },
      limit: 15,
    });

    expect(mockEmblemFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { name: { contains: "Tank", mode: "insensitive" } },
        orderBy: [{ name: "desc" }, { id: "desc" }],
        cursor: { id: 4 },
        skip: 1,
        take: 15,
      }),
    );
  });

  it("filters and orders items deterministically", async () => {
    await items.listItems({
      search: "Blade",
      category: "Attack",
      sort: "id_desc",
      limit: 30,
    });

    expect(mockItemFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { name: { contains: "Blade", mode: "insensitive" } },
            { display_name: { contains: "Blade", mode: "insensitive" } },
          ],
          category: { equals: "Attack", mode: "insensitive" },
        },
        orderBy: [{ id: "desc" }],
        take: 30,
      }),
    );
  });
});
