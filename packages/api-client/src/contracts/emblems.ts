import { z } from "zod";
import { createLimitSchema, cursorSchema } from "./common.ts";

export const emblemSortSchema = z.enum(["name_asc", "name_desc"]);

export const emblemListInputSchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  sort: emblemSortSchema.default("name_asc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),
});

export const emblemDetailInputSchema = z.object({
  id: z.number().int().positive(),
});

export type EmblemListInput = z.input<typeof emblemListInputSchema>;
export type EmblemDetailInput = z.input<typeof emblemDetailInputSchema>;
export type EmblemSort = z.output<typeof emblemSortSchema>;

export interface EmblemAttributeDto {
  label: string;
  value: string;
}

export interface EmblemDto {
  id: number;
  name: string;
  imgSrc: string | null;
  attributes: EmblemAttributeDto[];
}
