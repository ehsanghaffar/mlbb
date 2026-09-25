import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DatabaseConflictError, DatabaseQueryError } from "@mlbb/db/errors";
import {
  findLatestPatchRelease,
  findPatchReleaseByLabel,
  listPatchChanges,
  upsertPatchSnapshot,
} from "@mlbb/db/queries/patches";
import type {
  PatchChangeRecord,
  PatchChangeWithReleaseRecord,
  PatchReleaseDetailRecord,
  PatchReleaseSummaryRecord,
} from "@mlbb/db/queries/patches";
import type { PatchSnapshotInput } from "../src/contracts/patches.ts";
import {
  ApiConflictError,
  ApiDataAccessError,
  ApiValidationError,
} from "../src/internal/errors.ts";
import { encodeCursor } from "../src/internal/cursor.ts";
import { patchesApi } from "../src/services/patches.ts";

jest.mock("@mlbb/db/queries/patches", () => ({
  findLatestPatchRelease: jest.fn(),
  findPatchReleaseByLabel: jest.fn(),
  listPatchChanges: jest.fn(),
  upsertPatchSnapshot: jest.fn(),
}));

const findLatestMock = jest.mocked(findLatestPatchRelease);
const findByLabelMock = jest.mocked(findPatchReleaseByLabel);
const listChangesMock = jest.mocked(listPatchChanges);
const upsertSnapshotMock = jest.mocked(upsertPatchSnapshot);

const release: PatchReleaseSummaryRecord = {
  id: "patch-1",
  label: "Patch 1.0",
  version: "1.0",
  source: "test",
  source_url: "https://example.com/patch-1",
  published_at: new Date("2026-01-01T00:00:00.000Z"),
  captured_at: new Date("2026-01-02T00:00:00.000Z"),
  notes: "Release notes",
};

const change: PatchChangeRecord = {
  id: "change-1",
  patch_release_id: release.id,
  subject_type: "hero",
  subject_identifier: "Alyus",
  change_type: "buff",
  summary: "Alyus was buffed.",
  excerpt: null,
  created_at: new Date("2026-01-01T12:00:00.000Z"),
};

const detail: PatchReleaseDetailRecord = {
  ...release,
  patch_changes: [change],
};

const snapshot: PatchSnapshotInput = {
  label: "Patch 1.0",
  version: "1.0",
  source: "test",
  sourceUrl: "https://example.com/patch-1",
  publishedAt: "2026-01-01T00:00:00.000Z",
  capturedAt: "2026-01-02T00:00:00.000Z",
  notes: "Release notes",
  replaceChanges: true,
  changes: [
    {
      subjectType: "hero",
      subjectIdentifier: "Alyus",
      changeType: "buff",
      summary: "Alyus was buffed.",
      excerpt: null,
    },
  ],
};

function makeChange(id: string): PatchChangeRecord {
  return { ...change, id };
}

function makeChangeWithRelease(id: string): PatchChangeWithReleaseRecord {
  return {
    ...makeChange(id),
    patch_release: {
      id: release.id,
      label: release.label,
      version: release.version,
    },
  };
}

beforeEach(() => {
  jest.resetAllMocks();
  findLatestMock.mockResolvedValue(null);
  findByLabelMock.mockResolvedValue(null);
  listChangesMock.mockResolvedValue([]);
  upsertSnapshotMock.mockResolvedValue(detail);
});

describe("patchesApi", () => {
  it("reads the latest release as a summary by default", async () => {
    findLatestMock.mockResolvedValue(release);

    await expect(patchesApi.getLatest()).resolves.toEqual({
      id: "patch-1",
      label: "Patch 1.0",
      version: "1.0",
      source: "test",
      source_url: "https://example.com/patch-1",
      published_at: "2026-01-01T00:00:00.000Z",
      captured_at: "2026-01-02T00:00:00.000Z",
      notes: "Release notes",
    });
    expect(findLatestMock).toHaveBeenCalledWith(false);
  });

  it("returns a detail only when changes are requested", async () => {
    findLatestMock.mockResolvedValue({
      ...release,
      patch_changes: [change],
    });

    const result = await patchesApi.getLatest({ includeChanges: true });

    expect(result?.patch_changes).toHaveLength(1);
    expect(findLatestMock).toHaveBeenCalledWith(true);
  });

  it("reads a release by label as a summary by default", async () => {
    findByLabelMock.mockResolvedValue(release);

    const result = await patchesApi.getByLabel({ label: "  Patch 1.0  " });

    expect(findByLabelMock).toHaveBeenCalledWith("Patch 1.0", false);
    expect(result).not.toHaveProperty("patch_changes");
  });

  it("validates by-label reads before querying", async () => {
    await expect(
      patchesApi.getByLabel({
        label: "Patch 1.0",
        includeChanges: "yes",
      } as never),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(findByLabelMock).not.toHaveBeenCalled();
  });

  it("maps a full page and preserves its string cursor", async () => {
    listChangesMock.mockResolvedValue([
      makeChangeWithRelease("change-1"),
      makeChangeWithRelease("change-2"),
    ]);

    const result = await patchesApi.listChanges({
      includeRelease: true,
      limit: 2,
      cursor: encodeCursor({ id: "before" }),
      sort: "created_at_asc",
      subjectType: "hero",
      subjectIdentifier: "Alyus",
    });

    expect(listChangesMock).toHaveBeenCalledWith({
      includeRelease: true,
      limit: 2,
      cursor: { id: "before" },
      sort: "created_at_asc",
      subjectType: "hero",
      subjectIdentifier: "Alyus",
    });
    expect(result.items).toHaveLength(2);
    expect(result.items[0]?.patch_release.label).toBe("Patch 1.0");
    expect(result.nextCursor).toBe(encodeCursor({ id: "change-2" }));
  });

  it("returns a null cursor for a short page", async () => {
    listChangesMock.mockResolvedValue([makeChange("change-1")]);

    const result = await patchesApi.listChanges({ limit: 2 });

    expect(result).toMatchObject({ nextCursor: null });
  });

  it("translates database failures", async () => {
    findLatestMock.mockRejectedValue(new DatabaseQueryError("raw SQL"));

    await expect(patchesApi.getLatest()).rejects.toBeInstanceOf(
      ApiDataAccessError,
    );
  });

  it("validates and converts a snapshot before one database invocation", async () => {
    const result = await patchesApi.upsertSnapshot(snapshot);

    expect(upsertSnapshotMock).toHaveBeenCalledTimes(1);
    expect(upsertSnapshotMock).toHaveBeenCalledWith({
      ...snapshot,
      publishedAt: new Date("2026-01-01T00:00:00.000Z"),
      capturedAt: new Date("2026-01-02T00:00:00.000Z"),
    });
    expect(result.patch_changes[0]?.created_at).toBe(
      "2026-01-01T12:00:00.000Z",
    );
  });

  it("passes explicit non-replacement semantics to persistence", async () => {
    await patchesApi.upsertSnapshot({
      ...snapshot,
      replaceChanges: false,
    });

    expect(upsertSnapshotMock).toHaveBeenCalledWith(
      expect.objectContaining({ replaceChanges: false }),
    );
  });

  it("rejects invalid snapshots before starting persistence", async () => {
    await expect(
      patchesApi.upsertSnapshot({
        ...snapshot,
        replaceChanges: "yes",
        arbitrary: true,
      } as never),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(upsertSnapshotMock).not.toHaveBeenCalled();
  });

  it("translates snapshot conflicts to the public conflict error", async () => {
    upsertSnapshotMock.mockRejectedValue(
      new DatabaseConflictError("duplicate patch change"),
    );

    await expect(patchesApi.upsertSnapshot(snapshot)).rejects.toBeInstanceOf(
      ApiConflictError,
    );
  });

  it("exposes only the named snapshot mutation", () => {
    expect(patchesApi.upsertSnapshot).toEqual(expect.any(Function));
    expect(patchesApi).not.toHaveProperty("create");
    expect(patchesApi).not.toHaveProperty("update");
    expect(patchesApi).not.toHaveProperty("delete");
  });
});
