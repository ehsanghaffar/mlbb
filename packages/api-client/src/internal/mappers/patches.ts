import type {
  PatchChangeDto,
  PatchChangeWithReleaseDto,
  PatchChangeType,
  PatchDetailDto,
  PatchSubjectType,
  PatchSummaryDto,
} from "../../contracts/patches.ts";
import {
  patchChangeTypeSchema,
  patchSubjectTypeSchema,
} from "../../contracts/patches.ts";
import type {
  PatchChangeRecord,
  PatchChangeWithReleaseRecord,
  PatchReleaseSummaryRecord,
} from "@mlbb/db/queries/patches";
import { toIsoDateString, toRequiredIsoDateString } from "./date.ts";

export function mapPatchChange(record: PatchChangeRecord): PatchChangeDto {
  return {
    id: record.id,
    patch_release_id: record.patch_release_id,
    subject_type: mapSubjectType(record.subject_type),
    subject_identifier: record.subject_identifier,
    change_type: mapChangeType(record.change_type),
    summary: record.summary,
    excerpt: record.excerpt,
    created_at: toRequiredIsoDateString(record.created_at),
  };
}

export function mapPatchChangeWithRelease(
  record: PatchChangeWithReleaseRecord,
): PatchChangeWithReleaseDto {
  return {
    ...mapPatchChange(record),
    patch_release: record.patch_release,
  };
}

export function mapPatchSummary(
  record: PatchReleaseSummaryRecord,
): PatchSummaryDto {
  return {
    id: record.id,
    label: record.label,
    version: record.version,
    source: record.source,
    source_url: record.source_url,
    published_at: toIsoDateString(record.published_at),
    captured_at: toRequiredIsoDateString(record.captured_at),
    notes: record.notes,
  };
}

export function mapPatchDetail(
  record: PatchReleaseSummaryRecord,
): PatchDetailDto {
  return {
    ...mapPatchSummary(record),
    patch_changes: (record.patch_changes ?? []).map(mapPatchChange),
  };
}

function mapSubjectType(value: string): PatchSubjectType {
  const parsed = patchSubjectTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : "system";
}

function mapChangeType(value: string): PatchChangeType {
  const parsed = patchChangeTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : "adjusted";
}
