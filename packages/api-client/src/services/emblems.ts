import { findEmblemById, listEmblems } from "@mlbb/db/queries/emblems";
import type { Page } from "../contracts/common.ts";
import type {
  EmblemDetailInput,
  EmblemDto,
  EmblemListInput,
} from "../contracts/emblems.ts";
import {
  emblemDetailInputSchema,
  emblemListInputSchema,
} from "../contracts/emblems.ts";
import { executeDatabaseOperation } from "../internal/execution.ts";
import { mapEmblem } from "../internal/mappers/emblems.ts";
import { createPage, decodeNumericCursor } from "../internal/pagination.ts";
import { parseInput } from "../internal/service.ts";

async function list(input: EmblemListInput = {}): Promise<Page<EmblemDto>> {
  const parsedInput = parseInput(emblemListInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    listEmblems({
      ...parsedInput,
      cursor: decodeNumericCursor(parsedInput.cursor),
    }),
  );

  return createPage(records, parsedInput.limit, records.map(mapEmblem));
}

async function getById(input: EmblemDetailInput): Promise<EmblemDto | null> {
  const parsedInput = parseInput(emblemDetailInputSchema, input);
  const record = await executeDatabaseOperation(() =>
    findEmblemById(parsedInput.id),
  );

  return record ? mapEmblem(record) : null;
}

export const emblemsApi = {
  list,
  getById,
} as const;
