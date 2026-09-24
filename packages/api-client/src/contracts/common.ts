import { z } from "zod";

export const DEFAULT_LIST_LIMIT = 50;
export const MAX_LIST_LIMIT = 200;
export const HERO_BATCH_MAX_NAMES = 50;
export const CURSOR_MAX_LENGTH = 512;

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue =
  JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export const cursorSchema = z.string().trim().min(1).max(CURSOR_MAX_LENGTH);
export const isoDateTimeSchema = z.iso.datetime({ offset: true });

export function createLimitSchema(
  defaultValue = DEFAULT_LIST_LIMIT,
  maximum = MAX_LIST_LIMIT,
) {
  return z.coerce.number().int().min(1).max(maximum).default(defaultValue);
}
