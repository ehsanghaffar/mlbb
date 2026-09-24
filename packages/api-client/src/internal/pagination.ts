import type { Page } from "../contracts/common.ts";
import { decodeCursor, encodeCursor } from "./cursor.ts";
import { ApiValidationError } from "./errors.ts";

interface CursorRecord {
  id: number | string;
}

export function decodeNumericCursor(
  cursor: string | undefined,
): { id: number } | undefined {
  if (cursor === undefined) return undefined;
  const position = decodeCursor(cursor);

  if (typeof position.id !== "number") {
    throw new ApiValidationError("Cursor is invalid for this resource");
  }

  return { id: position.id };
}

export function decodeStringCursor(
  cursor: string | undefined,
): { id: string } | undefined {
  if (cursor === undefined) return undefined;
  const position = decodeCursor(cursor);

  if (typeof position.id !== "string") {
    throw new ApiValidationError("Cursor is invalid for this resource");
  }

  return { id: position.id };
}

export function createPage<TRecord extends CursorRecord, TItem>(
  records: TRecord[],
  limit: number,
  items: TItem[],
): Page<TItem> {
  const lastRecord = records.at(-1);

  return {
    items,
    nextCursor:
      records.length === limit && lastRecord
        ? typeof lastRecord.id === "number"
          ? encodeCursor({ id: lastRecord.id })
          : encodeCursor({ id: lastRecord.id })
        : null,
  };
}
