import { z } from "zod";
import {
  createLimitSchema,
  cursorSchema,
  isoDateTimeSchema,
} from "./common.ts";

export const patchSubjectTypeSchema = z.enum(["hero", "item", "system", "ui"]);
export const patchChangeTypeSchema = z.enum([
  "buff",
  "nerf",
  "rework",
  "new",
  "removed",
  "adjusted",
]);
export const patchChangeSortSchema = z.enum([
  "created_at_desc",
  "created_at_asc",
]);

export const patchLatestInputSchema = z.object({
  includeChanges: z.boolean().default(false),
});

export const patchReleaseInputSchema = z.object({
  label: z.string().trim().min(1).max(100),
  includeChanges: z.boolean().default(false),
});

export const patchChangeListInputSchema = z.object({
  patchReleaseId: z.string().trim().min(1).optional(),
  subjectType: patchSubjectTypeSchema.optional(),
  subjectIdentifier: z.string().trim().min(1).max(100).optional(),
  includeRelease: z.boolean().default(false),
  sort: patchChangeSortSchema.default("created_at_desc"),
  cursor: cursorSchema.optional(),
  limit: createLimitSchema(),
});

export const patchChangeInputSchema = z.strictObject({
  subjectType: patchSubjectTypeSchema,
  subjectIdentifier: z.string().trim().min(1).max(100),
  changeType: patchChangeTypeSchema,
  summary: z.string().trim().min(1).max(10_000),
  excerpt: z.string().trim().max(10_000).nullable().optional(),
});

export const patchSnapshotInputSchema = z.strictObject({
  label: z.string().trim().min(1).max(100),
  version: z.string().trim().min(1).max(50).nullable().optional(),
  source: z.string().trim().min(1).max(200),
  sourceUrl: z.string().url().nullable().optional(),
  publishedAt: isoDateTimeSchema.nullable().optional(),
  capturedAt: isoDateTimeSchema.optional(),
  notes: z.string().trim().max(20_000).nullable().optional(),
  replaceChanges: z.boolean(),
  changes: z.array(patchChangeInputSchema),
});

export type PatchLatestInput = z.input<typeof patchLatestInputSchema>;
export type PatchReleaseInput = z.input<typeof patchReleaseInputSchema>;
export type PatchChangeListInput = z.input<typeof patchChangeListInputSchema>;
export type PatchChangeInput = z.output<typeof patchChangeInputSchema>;
export type PatchSnapshotInput = z.output<typeof patchSnapshotInputSchema>;
export type PatchSubjectType = z.output<typeof patchSubjectTypeSchema>;
export type PatchChangeType = z.output<typeof patchChangeTypeSchema>;
export type PatchChangeSort = z.output<typeof patchChangeSortSchema>;

export interface PatchSummaryDto {
  id: string;
  label: string;
  version: string | null;
  source: string;
  source_url: string | null;
  published_at: string | null;
  captured_at: string;
  notes: string | null;
}

export interface PatchChangeDto {
  id: string;
  patch_release_id: string;
  subject_type: PatchSubjectType;
  subject_identifier: string;
  change_type: PatchChangeType;
  summary: string;
  excerpt: string | null;
  created_at: string;
}

export interface PatchChangeWithReleaseDto extends PatchChangeDto {
  patch_release: {
    id: string;
    label: string;
    version: string | null;
  };
}

export interface PatchDetailDto extends PatchSummaryDto {
  patch_changes: PatchChangeDto[];
}
