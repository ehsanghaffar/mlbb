import { prisma, withDatabaseErrors } from "../client.ts";
import type { EmblemListQuery, EmblemRecord } from "./types.ts";

export type { EmblemListQuery, EmblemRecord } from "./types.ts";

const EMBLEM_DEFAULT_LIMIT = 50;
const EMBLEM_MAX_LIMIT = 200;

const emblemSelect = {
  id: true,
  name: true,
  img_src: true,
  attributes: true,
};

function normalizeLimit(value: number | undefined): number {
  if (value === undefined) return EMBLEM_DEFAULT_LIMIT;
  return Math.min(Math.max(Math.trunc(value), 1), EMBLEM_MAX_LIMIT);
}

export async function listEmblems(
  input: EmblemListQuery = {},
): Promise<EmblemRecord[]> {
  const search = input.search?.trim();
  const orderBy =
    input.sort === "name_desc"
      ? [{ name: "desc" as const }, { id: "desc" as const }]
      : [{ name: "asc" as const }, { id: "asc" as const }];

  return withDatabaseErrors(() =>
    prisma.emblem.findMany({
      where: search
        ? { name: { contains: search, mode: "insensitive" } }
        : undefined,
      select: emblemSelect,
      orderBy,
      take: normalizeLimit(input.limit),
      ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
    }),
  );
}

export async function findEmblemById(id: number): Promise<EmblemRecord | null> {
  return withDatabaseErrors(() =>
    prisma.emblem.findUnique({ where: { id }, select: emblemSelect }),
  );
}
