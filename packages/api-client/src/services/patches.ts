import {
  findLatestPatchRelease,
  findPatchReleaseByLabel,
  listPatchChanges,
} from "@mlbb/db/queries/patches";
import type {
  PatchChangeRecord,
  PatchChangeWithReleaseRecord,
} from "@mlbb/db/queries/patches";
import type { Page } from "../contracts/common.ts";
import type {
  PatchChangeDto,
  PatchChangeListInput,
  PatchChangeWithReleaseDto,
  PatchDetailDto,
  PatchLatestInput,
  PatchReleaseInput,
  PatchSummaryDto,
} from "../contracts/patches.ts";
import {
  patchChangeListInputSchema,
  patchLatestInputSchema,
  patchReleaseInputSchema,
} from "../contracts/patches.ts";
import { executeDatabaseRead } from "../internal/execution.ts";
import {
  mapPatchChange,
  mapPatchChangeWithRelease,
  mapPatchDetail,
  mapPatchSummary,
} from "../internal/mappers/patches.ts";
import { createPage, decodeStringCursor } from "../internal/pagination.ts";
import { parseInput } from "../internal/service.ts";

type LatestSummaryInput = PatchLatestInput & { includeChanges?: false };
type LatestDetailInput = PatchLatestInput & { includeChanges: true };
type ReleaseSummaryInput = PatchReleaseInput & { includeChanges?: false };
type ReleaseDetailInput = PatchReleaseInput & { includeChanges: true };
type ChangeListInput = PatchChangeListInput & { includeRelease?: false };
type ChangeWithReleaseListInput = PatchChangeListInput & {
  includeRelease: true;
};

function getLatest(input?: LatestSummaryInput): Promise<PatchSummaryDto | null>;
function getLatest(input: LatestDetailInput): Promise<PatchDetailDto | null>;
async function getLatest(
  input: PatchLatestInput = { includeChanges: false },
): Promise<PatchSummaryDto | PatchDetailDto | null> {
  const parsedInput = parseInput(patchLatestInputSchema, input);
  const release = await executeDatabaseRead(() =>
    findLatestPatchRelease(parsedInput.includeChanges),
  );

  if (!release) return null;
  return parsedInput.includeChanges
    ? mapPatchDetail(release)
    : mapPatchSummary(release);
}

function getByLabel(
  input: ReleaseSummaryInput,
): Promise<PatchSummaryDto | null>;
function getByLabel(input: ReleaseDetailInput): Promise<PatchDetailDto | null>;
async function getByLabel(
  input: PatchReleaseInput,
): Promise<PatchSummaryDto | PatchDetailDto | null> {
  const parsedInput = parseInput(patchReleaseInputSchema, input);
  const release = await executeDatabaseRead(() =>
    findPatchReleaseByLabel(parsedInput.label, parsedInput.includeChanges),
  );

  if (!release) return null;
  return parsedInput.includeChanges
    ? mapPatchDetail(release)
    : mapPatchSummary(release);
}

function listChanges(input?: ChangeListInput): Promise<Page<PatchChangeDto>>;
function listChanges(
  input: ChangeWithReleaseListInput,
): Promise<Page<PatchChangeWithReleaseDto>>;
async function listChanges(
  input: PatchChangeListInput = {},
): Promise<Page<PatchChangeDto> | Page<PatchChangeWithReleaseDto>> {
  const parsedInput = parseInput(patchChangeListInputSchema, input);
  const records = await executeDatabaseRead(() =>
    listPatchChanges({
      ...parsedInput,
      cursor: decodeStringCursor(parsedInput.cursor),
    }),
  );

  if (parsedInput.includeRelease) {
    return createPage(
      records as PatchChangeWithReleaseRecord[],
      parsedInput.limit,
      (records as PatchChangeWithReleaseRecord[]).map(
        mapPatchChangeWithRelease,
      ),
    );
  }

  return createPage(
    records as PatchChangeRecord[],
    parsedInput.limit,
    (records as PatchChangeRecord[]).map(mapPatchChange),
  );
}

export const patchesApi = {
  getLatest,
  getByLabel,
  listChanges,
} as const;
