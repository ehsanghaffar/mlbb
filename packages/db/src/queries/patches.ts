import { DatabaseNotFoundError } from "../errors.ts";
import { prisma, withDatabaseErrors } from "../client.ts";
import type {
  PatchChangeListQuery,
  PatchChangeRecord,
  PatchChangeWithReleaseRecord,
  PatchReleaseDetailRecord,
  PatchReleaseSummaryRecord,
  PatchSnapshotInput,
} from "./types.ts";

export type {
  PatchChangeInput,
  PatchChangeListQuery,
  PatchChangeRecord,
  PatchChangeWithReleaseRecord,
  PatchReleaseDetailRecord,
  PatchReleaseSummaryRecord,
  PatchSnapshotInput,
} from "./types.ts";

const PATCH_CHANGE_DEFAULT_LIMIT = 50;
const PATCH_CHANGE_MAX_LIMIT = 200;

const patchChangeSelect = {
  id: true,
  patch_release_id: true,
  subject_type: true,
  subject_identifier: true,
  change_type: true,
  summary: true,
  excerpt: true,
  created_at: true,
};

const patchReleaseSummarySelect = {
  id: true,
  label: true,
  version: true,
  source: true,
  source_url: true,
  published_at: true,
  captured_at: true,
  notes: true,
};

function normalizeLimit(value: number | undefined): number {
  if (value === undefined) return PATCH_CHANGE_DEFAULT_LIMIT;
  return Math.min(Math.max(Math.trunc(value), 1), PATCH_CHANGE_MAX_LIMIT);
}

export async function findLatestPatchRelease(
  includeChanges = false,
): Promise<PatchReleaseSummaryRecord | null> {
  return withDatabaseErrors(() =>
    includeChanges
      ?           prisma.patchRelease.findFirst({
          orderBy: [{ captured_at: "desc" }, { id: "desc" }],
          select: {
            ...patchReleaseSummarySelect,
            patch_changes: {
              select: patchChangeSelect,
              orderBy: [{ created_at: "asc" }, { id: "asc" }],
              take: PATCH_CHANGE_MAX_LIMIT,
            },
          },
        })
      : prisma.patchRelease.findFirst({
          orderBy: [{ captured_at: "desc" }, { id: "desc" }],
          select: patchReleaseSummarySelect,
        }),
  );
}

export async function findPatchReleaseByLabel(
  label: string,
  includeChanges = false,
): Promise<PatchReleaseSummaryRecord | null> {
  const normalizedLabel = label.trim();
  if (!normalizedLabel) return null;

  return withDatabaseErrors(() =>
    includeChanges
      ? prisma.patchRelease.findUnique({
          where: { label: normalizedLabel },
          select: {
            ...patchReleaseSummarySelect,
            patch_changes: {
              select: patchChangeSelect,
              orderBy: [{ created_at: "asc" }, { id: "asc" }],
              take: PATCH_CHANGE_MAX_LIMIT,
            },
          },
        })
      : prisma.patchRelease.findUnique({
          where: { label: normalizedLabel },
          select: patchReleaseSummarySelect,
        }),
  );
}

export async function listPatchChanges(
  input: PatchChangeListQuery = {},
): Promise<PatchChangeRecord[] | PatchChangeWithReleaseRecord[]> {
  const orderBy =
    input.sort === "created_at_asc"
      ? [{ created_at: "asc" as const }, { id: "asc" as const }]
      : [{ created_at: "desc" as const }, { id: "desc" as const }];
  const where = {
    ...(input.patchReleaseId ? { patch_release_id: input.patchReleaseId } : {}),
    ...(input.subjectType ? { subject_type: input.subjectType } : {}),
    ...(input.subjectIdentifier
      ? { subject_identifier: input.subjectIdentifier }
      : {}),
  };
  const pagination = {
    take: normalizeLimit(input.limit),
    ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
  };

  if (input.includeRelease) {
    return withDatabaseErrors(() =>
      prisma.patchChange.findMany({
        where,
        select: {
          ...patchChangeSelect,
          patch_release: {
            select: { id: true, label: true, version: true },
          },
        },
        orderBy,
        ...pagination,
      }),
    );
  }

  return withDatabaseErrors(() =>
    prisma.patchChange.findMany({
      where,
      select: patchChangeSelect,
      orderBy,
      ...pagination,
    }),
  );
}

export async function upsertPatchSnapshot(
  input: PatchSnapshotInput,
): Promise<PatchReleaseDetailRecord> {
  return withDatabaseErrors(() =>
    prisma.$transaction(async (transaction) => {
      const release = await transaction.patchRelease.upsert({
        where: { label: input.label },
        update: {
          version: input.version ?? null,
          source: input.source,
          source_url: input.sourceUrl ?? null,
          published_at: input.publishedAt ?? null,
          captured_at: input.capturedAt ?? new Date(),
          notes: input.notes ?? null,
        },
        create: {
          label: input.label,
          version: input.version ?? null,
          source: input.source,
          source_url: input.sourceUrl ?? null,
          published_at: input.publishedAt ?? null,
          captured_at: input.capturedAt ?? new Date(),
          notes: input.notes ?? null,
        },
        select: { id: true },
      });

      if (input.replaceChanges) {
        const identifiers = input.changes.map(
          (change) => change.subjectIdentifier,
        );
        await transaction.patchChange.deleteMany({
          where: {
            patch_release_id: release.id,
            ...(identifiers.length > 0
              ? { subject_identifier: { notIn: identifiers } }
              : {}),
          },
        });
      }

      for (const change of input.changes) {
        await transaction.patchChange.upsert({
          where: {
            patch_release_id_subject_identifier: {
              patch_release_id: release.id,
              subject_identifier: change.subjectIdentifier,
            },
          },
          update: {
            subject_type: change.subjectType,
            change_type: change.changeType,
            summary: change.summary,
            excerpt: change.excerpt ?? null,
          },
          create: {
            patch_release_id: release.id,
            subject_type: change.subjectType,
            subject_identifier: change.subjectIdentifier,
            change_type: change.changeType,
            summary: change.summary,
            excerpt: change.excerpt ?? null,
          },
        });
      }

      const snapshot = await transaction.patchRelease.findUnique({
        where: { id: release.id },
        select: {
          ...patchReleaseSummarySelect,
          patch_changes: {
            select: patchChangeSelect,
            orderBy: [{ created_at: "asc" }, { id: "asc" }],
          },
        },
      });

      if (!snapshot) throw new DatabaseNotFoundError();
      return snapshot;
    }),
  );
}
