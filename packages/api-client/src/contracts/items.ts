import { z } from "zod";
import { createLimitSchema, cursorSchema, type JsonValue } from "./common.ts";

export const itemSortSchema = z.enum(["id_asc", "id_desc"]);

export const itemCategorySchema = z.enum([
  "Attack",
  "Attack & Magic",
  "Attack, Magic & Defense",
  "Defense",
  "Magic",
  "Movement",
]);

export const itemListInputSchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  category: itemCategorySchema.optional(),
  sort: itemSortSchema.default("id_asc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),
});

export const itemDetailInputSchema = z.object({
  id: z.number().int().positive(),
});

export type ItemListInput = z.input<typeof itemListInputSchema>;
export type ItemDetailInput = z.input<typeof itemDetailInputSchema>;
export type ItemSort = z.output<typeof itemSortSchema>;
export type ItemCategory = z.output<typeof itemCategorySchema>;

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
