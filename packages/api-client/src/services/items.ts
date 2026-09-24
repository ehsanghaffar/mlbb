import { findItemById, listItems } from "@mlbb/db/queries/items";
import type { Page } from "../contracts/common.ts";
import type {
  ItemDetailInput,
  ItemDto,
  ItemListInput,
} from "../contracts/items.ts";
import {
  itemDetailInputSchema,
  itemListInputSchema,
} from "../contracts/items.ts";
import { executeDatabaseOperation } from "../internal/execution.ts";
import { mapItem } from "../internal/mappers/items.ts";
import { createPage, decodeNumericCursor } from "../internal/pagination.ts";
import { parseInput } from "../internal/service.ts";

async function list(input: ItemListInput = {}): Promise<Page<ItemDto>> {
  const parsedInput = parseInput(itemListInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    listItems({
      ...parsedInput,
      cursor: decodeNumericCursor(parsedInput.cursor),
    }),
  );

  return createPage(records, parsedInput.limit, records.map(mapItem));
}

async function getById(input: ItemDetailInput): Promise<ItemDto | null> {
  const parsedInput = parseInput(itemDetailInputSchema, input);
  const record = await executeDatabaseOperation(() =>
    findItemById(parsedInput.id),
  );

  return record ? mapItem(record) : null;
}

export const itemsApi = {
  list,
  getById,
} as const;
