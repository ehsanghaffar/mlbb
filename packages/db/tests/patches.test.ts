import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { prisma } from "../src/client.ts";
import {
  findLatestPatchRelease,
  listPatchChanges,
  upsertPatchSnapshot,
} from "../src/queries/patches.ts";

jest.mock("../src/client.ts", () => ({
  prisma: {
    patchRelease: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    patchChange: {
      findMany: jest.fn(),
      deleteMany: jest.fn(),
      upsert: jest.fn(),
    },
    $transaction: jest.fn(),
  },
  withDatabaseErrors: (operation: () => Promise<unknown>) => operation(),
}));

const mockPatchReleaseFindFirst = prisma.patchRelease
  .findFirst as unknown as jest.Mock<(query: unknown) => Promise<unknown>>;
const mockPatchChangeFindMany = prisma.patchChange
  .findMany as unknown as jest.Mock<(query: unknown) => Promise<unknown>>;
const mockPatchChangeDeleteMany = prisma.patchChange
  .deleteMany as unknown as jest.Mock<(query: unknown) => Promise<unknown>>;
const mockPatchChangeUpsert = prisma.patchChange.upsert as unknown as jest.Mock<
  (query: unknown) => Promise<unknown>
>;
const mockPatchReleaseUpsert = prisma.patchRelease
  .upsert as unknown as jest.Mock<(query: unknown) => Promise<unknown>>;
const mockSnapshotFindUnique = prisma.patchRelease
  .findUnique as unknown as jest.Mock<(query: unknown) => Promise<unknown>>;
const mockTransaction = prisma.$transaction as unknown as jest.Mock<
  (operation: (transaction: unknown) => Promise<unknown>) => Promise<unknown>
>;

interface PatchSummaryQuery {
  orderBy: unknown;
  select: { patch_changes?: unknown };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPatchReleaseFindFirst.mockResolvedValue(null);
  mockSnapshotFindUnique.mockResolvedValue(null);
  mockPatchChangeFindMany.mockResolvedValue([]);
  mockPatchChangeDeleteMany.mockResolvedValue({ count: 0 });
  mockPatchChangeUpsert.mockResolvedValue({});
  mockPatchReleaseUpsert.mockResolvedValue({ id: "release-1" });
});

describe("patch queries", () => {
  it("keeps summary reads free of patch changes by default", async () => {
    await findLatestPatchRelease();

    const query = mockPatchReleaseFindFirst.mock
      .calls[0]?.[0] as PatchSummaryQuery;
    expect(query.orderBy).toEqual([{ captured_at: "desc" }, { id: "desc" }]);
    expect(query.select.patch_changes).toBeUndefined();
  });

  it("paginates change lists with a string id cursor", async () => {
    await listPatchChanges({
      patchReleaseId: "release-1",
      subjectType: "hero",
      subjectIdentifier: "Miya",
      includeRelease: true,
      cursor: { id: "change-9" },
      limit: 20,
    });

    expect(mockPatchChangeFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          patch_release_id: "release-1",
          subject_type: "hero",
          subject_identifier: "Miya",
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        cursor: { id: "change-9" },
        skip: 1,
        take: 20,
      }),
    );
  });

  it("upserts a snapshot and replacement set in one transaction", async () => {
    const transaction = {
      patchRelease: {
        upsert: mockPatchReleaseUpsert,
        findUnique: mockSnapshotFindUnique,
      },
      patchChange: {
        deleteMany: mockPatchChangeDeleteMany,
        upsert: mockPatchChangeUpsert,
      },
    };
    mockTransaction.mockImplementation(async (operation) =>
      operation(transaction),
    );
    mockSnapshotFindUnique.mockResolvedValue({
      id: "release-1",
      label: "Session 42",
      version: null,
      source: "mobilelegends.com",
      source_url: null,
      published_at: null,
      captured_at: new Date("2026-01-01T00:00:00.000Z"),
      notes: null,
      patch_changes: [],
    });

    await upsertPatchSnapshot({
      label: "Session 42",
      source: "mobilelegends.com",
      replaceChanges: true,
      changes: [
        {
          subjectType: "hero",
          subjectIdentifier: "Miya",
          changeType: "buff",
          summary: "Adjustment",
        },
      ],
    });

    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockPatchChangeDeleteMany).toHaveBeenCalledWith({
      where: {
        patch_release_id: "release-1",
        subject_identifier: { notIn: ["Miya"] },
      },
    });
    expect(mockPatchChangeUpsert).toHaveBeenCalledTimes(1);
  });

  it("propagates a failed change write from the transaction", async () => {
    const failure = new Error("change write failed");
    const transaction = {
      patchRelease: {
        upsert: mockPatchReleaseUpsert,
        findUnique: mockSnapshotFindUnique,
      },
      patchChange: {
        deleteMany: mockPatchChangeDeleteMany,
        upsert: mockPatchChangeUpsert,
      },
    };
    mockTransaction.mockImplementation(async (operation) =>
      operation(transaction),
    );
    mockPatchChangeUpsert.mockRejectedValue(failure);

    await expect(
      upsertPatchSnapshot({
        label: "Session 42",
        source: "mobilelegends.com",
        replaceChanges: false,
        changes: [
          {
            subjectType: "hero",
            subjectIdentifier: "Miya",
            changeType: "buff",
            summary: "Adjustment",
          },
        ],
      }),
    ).rejects.toBe(failure);
    expect(mockTransaction).toHaveBeenCalledTimes(1);
  });
});
