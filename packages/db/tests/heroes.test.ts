import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { prisma } from "../src/client.ts";
import {
  findCounterOptions,
  findHeroByName,
  findHeroesByNames,
  findHeroMatchups,
  listHeroes,
} from "../src/queries/heroes.ts";

jest.mock("../src/client.ts", () => ({
  prisma: {
    hero: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    relation: {
      findMany: jest.fn(),
    },
  },
  withDatabaseErrors: (operation: () => Promise<unknown>) => operation(),
}));

const mockHeroFindMany = prisma.hero.findMany as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockHeroFindFirst = prisma.hero.findFirst as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockRelationFindMany = prisma.relation.findMany as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;

interface HeroDetailQuery {
  where: unknown;
  include?: unknown;
  select: {
    statistics: { take: number };
    relations: { take: number };
  };
}

interface HeroBatchQuery {
  where: { hero_name: { in: string[] } };
}

interface CounterOptionsQuery {
  select: {
    relations: {
      where: { type: string };
      take: number;
    };
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockHeroFindMany.mockResolvedValue([]);
  mockHeroFindFirst.mockResolvedValue(null);
  mockRelationFindMany.mockResolvedValue([]);
});

describe("hero queries", () => {
  it("uses filters, stable ordering, and a cursor for hero lists", async () => {
    await listHeroes({
      search: " miya ",
      roles: ["Marksman"],
      lanes: ["Gold Lane"],
      tiers: ["S", "SS"],
      sort: "name_asc",
      cursor: { id: 17 },
      limit: 25,
    });

    expect(mockHeroFindMany).toHaveBeenCalledWith({
      where: {
        AND: [
          { hero_name: { contains: "miya", mode: "insensitive" } },
          { OR: [{ role: { array_contains: ["Marksman"] } }] },
          { OR: [{ lane: { array_contains: ["Gold Lane"] } }] },
          { tier: { in: ["S", "SS"] } },
        ],
      },
      select: {
        id: true,
        hero_name: true,
        img_src: true,
        role: true,
        lane: true,
        speciality: true,
        tier: true,
        previous_tier: true,
        score: true,
      },
      orderBy: [{ hero_name: "asc" }, { id: "asc" }],
      take: 25,
      cursor: { id: 17 },
      skip: 1,
    });
  });

  it("looks up hero details case-insensitively with bounded relation selects", async () => {
    await findHeroByName(" Miya ");

    const query = mockHeroFindFirst.mock.calls[0]?.[0] as HeroDetailQuery;
    expect(query.where).toEqual({
      hero_name: { equals: "miya", mode: "insensitive" },
    });
    expect(query.include).toBeUndefined();
    expect(query.select.statistics).toEqual(
      expect.objectContaining({ take: 100 }),
    );
    expect(query.select.relations).toEqual(
      expect.objectContaining({ take: 200 }),
    );
  });

  it("returns null without querying for an empty hero name", async () => {
    await expect(findHeroByName("   ")).resolves.toBeNull();
    expect(mockHeroFindFirst).not.toHaveBeenCalled();
  });

  it("deduplicates and caps a batch with one database query", async () => {
    const names = [
      " Miya ",
      "miya",
      ...Array.from({ length: 50 }, (_, index) => `hero-${index}`),
    ];

    const expectedNames = [
      "miya",
      ...Array.from({ length: 49 }, (_, index) => `hero-${index}`),
    ];
    mockHeroFindMany.mockResolvedValueOnce([{ hero_name: "Miya" }]);

    const result = await findHeroesByNames(names);

    expect(mockHeroFindMany).toHaveBeenCalledTimes(1);
    const query = mockHeroFindMany.mock.calls[0]?.[0] as HeroBatchQuery;
    expect(query.where.hero_name.in).toEqual(expectedNames);
    expect(result.records).toEqual([{ hero_name: "Miya" }]);
    expect(result.missingNames).toEqual(expectedNames.slice(1));
  });

  it("filters matchups by relation type and orders by score then name", async () => {
    await findHeroMatchups({
      heroName: "Miya",
      relationType: "weak_against",
      sort: "score_desc",
      limit: 10,
    });

    expect(mockRelationFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          hero: {
            hero_name: { equals: "Miya", mode: "insensitive" },
          },
          type: "weak_against",
        },
        orderBy: [
          { weighted_score: "desc" },
          { hero_name: "asc" },
          { id: "asc" },
        ],
        take: 10,
      }),
    );
  });

  it("loads only weak-against relations for counter options", async () => {
    await findCounterOptions();

    const query = mockHeroFindMany.mock.calls[0]?.[0] as CounterOptionsQuery;
    expect(query.select.relations.where).toEqual({ type: "weak_against" });
    expect(query.select.relations.take).toBe(100);
  });
});
