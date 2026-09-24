import { prisma, withDatabaseErrors } from "../client.ts";
import type { ItemListQuery, ItemRecord } from "./types.ts";

export type { ItemListQuery, ItemRecord } from "./types.ts";

const ITEM_DEFAULT_LIMIT = 50;
const ITEM_MAX_LIMIT = 200;

const itemSelect = {
  id: true,
  name: true,
  display_name: true,
  category: true,
  stats: true,
  passive_name: true,
  passive_type: true,
  passive_desc: true,
  price_total: true,
  price_sell: true,
  sellable: true,
  tags: true,
  image_path: true,
};

function normalizeLimit(value: number | undefined): number {
  if (value === undefined) return ITEM_DEFAULT_LIMIT;
  return Math.min(Math.max(Math.trunc(value), 1), ITEM_MAX_LIMIT);
}

export async function listItems(
  input: ItemListQuery = {},
): Promise<ItemRecord[]> {
  const search = input.search?.trim();
  const category = input.category?.trim();
  const orderBy =
    input.sort === "id_desc"
      ? [{ id: "desc" as const }]
      : [{ id: "asc" as const }];

  return withDatabaseErrors(() =>
    prisma.item.findMany({
      where: {
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" as const } },
                {
                  display_name: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              ],
            }
          : {}),
        ...(category
          ? { category: { equals: category, mode: "insensitive" as const } }
          : {}),
      },
      select: itemSelect,
      orderBy,
      take: normalizeLimit(input.limit),
      ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
    }),
  );
}

export async function findItemById(id: number): Promise<ItemRecord | null> {
  return withDatabaseErrors(() =>
    prisma.item.findUnique({ where: { id }, select: itemSelect }),
  );
}
