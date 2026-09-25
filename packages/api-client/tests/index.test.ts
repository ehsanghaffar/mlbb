import { describe, expect, it, jest } from "@jest/globals";

jest.mock("server-only", () => ({}));
jest.mock("../src/services/emblems.ts", () => ({ emblemsApi: {} }));
jest.mock("../src/services/heroes.ts", () => ({ heroesApi: {} }));
jest.mock("../src/services/home.ts", () => ({ homeApi: {} }));
jest.mock("../src/services/items.ts", () => ({ itemsApi: {} }));
jest.mock("../src/services/patches.ts", () => ({
  patchesApi: { upsertSnapshot: jest.fn() },
}));
jest.mock("../src/services/statistics.ts", () => ({ statisticsApi: {} }));

describe("server runtime facade", () => {
  it("exports only public errors and read namespaces", async () => {
    const runtime = await import("../src/index.ts");

    expect(Object.keys(runtime).sort()).toEqual([
      "ApiConflictError",
      "ApiDataAccessError",
      "ApiError",
      "ApiNotFoundError",
      "ApiValidationError",
      "emblemsApi",
      "heroesApi",
      "homeApi",
      "itemsApi",
      "patchesApi",
      "statisticsApi",
    ]);
  });

  it("exposes only the named mutation and no internal helpers", async () => {
    const runtime = await import("../src/index.ts");

    expect(runtime.patchesApi).toHaveProperty("upsertSnapshot");
    expect(runtime.patchesApi).not.toHaveProperty("create");
    expect(runtime.patchesApi).not.toHaveProperty("update");
    expect(runtime.patchesApi).not.toHaveProperty("delete");
    expect(runtime).not.toHaveProperty("mapPatchChange");
    expect(runtime).not.toHaveProperty("decodeCursor");
    expect(runtime).not.toHaveProperty("translateDatabaseError");
  });
});
