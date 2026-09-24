import { z } from "zod";
import { createLimitSchema, cursorSchema } from "./common.ts";

export const statisticSortSchema = z.enum([
  "created_at_desc",
  "created_at_asc",
]);

export const statisticListInputSchema = z.object({
  heroId: z.number().int().positive(),
  rankId: z.number().int().positive(),
  timeframeId: z.number().int().positive(),
  sort: statisticSortSchema.default("created_at_desc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),
});

export const statisticLatestInputSchema = z.object({
  heroId: z.number().int().positive(),
  rankId: z.number().int().positive(),
  timeframeId: z.number().int().positive(),
});

export type StatisticListInput = z.output<typeof statisticListInputSchema>;
export type StatisticLatestInput = z.output<typeof statisticLatestInputSchema>;
export type StatisticSort = z.output<typeof statisticSortSchema>;

export interface StatisticDto {
  hero_id: number;
  pick_rate: number;
  win_rate: number;
  ban_rate: number;
  rank_name: string;
  rank_id: number;
  timeframe_name: string;
  timeframe_id: number;
  created_at: string;
}
