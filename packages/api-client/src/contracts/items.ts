import { z } from "zod";
import { createLimitSchema, cursorSchema, type JsonValue } from "./common.ts";

export const itemSortSchema = z.enum(["id_asc", "id_desc"]);

export const itemListInputSchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  sort: itemSortSchema.default("id_asc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),
});

export type ItemListInput = z.output<typeof itemListInputSchema>;
export type ItemSort = z.output<typeof itemSortSchema>;

export interface ItemDto {
  id: number;
  name: string;
  display_name: string;
  category: string;
  stats: JsonValue;
  passive_name: string | null;
  passive_type: string | null;
  passive_desc: string | null;
  price_total: number | null;
  price_sell: number | null;
  sellable: number | null;
  tags: JsonValue;
  image_path: string | null;
}
