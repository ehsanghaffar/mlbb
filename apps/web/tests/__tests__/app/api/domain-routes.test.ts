import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { NextRequest } from "next/server";
import type {
  EmblemDto,
  HeroSummaryDto,
  ItemDto,
  PatchSummaryDto,
} from "@mlbb/api-client/contracts";

jest.mock("@mlbb/api-client", () => {
  class MockApiError extends Error {
    constructor(
      readonly code: string,
      message: string,
      readonly issues: { path: string; message: string }[] = [],
    ) {
      super(message);
    }
  }

  class MockApiValidationError extends MockApiError {
    constructor(message = "Request validation failed", issues: { path: string; message: string }[] = []) {
      super("VALIDATION_ERROR", message, issues);
    }
  }

  class MockApiNotFoundError extends MockApiError {
    constructor(message = "The requested resource was not found") {
      super("NOT_FOUND", message);
    }
  }

  class MockApiConflictError extends MockApiError {
    constructor(message = "The request conflicts with the current resource state") {
      super("CONFLICT", message);
    }
  }

  class MockApiDataAccessError extends MockApiError {
    constructor(message = "The requested data could not be accessed") {
      super("DATA_ACCESS_ERROR", message);
    }
  }

  return {
    ApiValidationError: MockApiValidationError,
    ApiNotFoundError: MockApiNotFoundError,
    ApiConflictError: MockApiConflictError,
    ApiDataAccessError: MockApiDataAccessError,
    heroesApi: {
      list: jest.fn(),
      getMatchups: jest.fn(),
      getCounterOptions: jest.fn(),
    },
    emblemsApi: { list: jest.fn() },
    itemsApi: { list: jest.fn() },
    patchesApi: {
      getLatest: jest.fn(),
      getByLabel: jest.fn(),
      listChanges: jest.fn(),
    },
  };
});

type ApiClientModule = typeof import("@mlbb/api-client");
const apiClient = jest.requireMock("@mlbb/api-client") as {
  heroesApi: {
    list: jest.MockedFunction<ApiClientModule["heroesApi"]["list"]>;
    getMatchups: jest.MockedFunction<ApiClientModule["heroesApi"]["getMatchups"]>;
    getCounterOptions: jest.MockedFunction<
      ApiClientModule["heroesApi"]["getCounterOptions"]
    >;
  };
  emblemsApi: {
    list: jest.MockedFunction<ApiClientModule["emblemsApi"]["list"]>;
  };
  itemsApi: {
    list: jest.MockedFunction<ApiClientModule["itemsApi"]["list"]>;
  };
  patchesApi: {
    getLatest: jest.MockedFunction<ApiClientModule["patchesApi"]["getLatest"]>;
    getByLabel: jest.MockedFunction<ApiClientModule["patchesApi"]["getByLabel"]>;
    listChanges: jest.MockedFunction<ApiClientModule["patchesApi"]["listChanges"]>;
  };
};

const hero: HeroSummaryDto = {
  hero_id: 1,
  hero_name: "Miya",
  img_src: "/miya.png",
  role: ["Marksman"],
  lane: ["Gold Lane"],
  speciality: ["Burst"],
  tier: "S",
  previous_tier: "A",
  score: 95,
};

const emblem: EmblemDto = {
  id: 1,
  name: "Emblem One",
  imgSrc: "/emblem-one.png",
  attributes: [{ label: "Cooldown", value: "5%" }],
};

const item: ItemDto = {
  id: 1,
  name: "Blade of Despair",
  display_name: "Blade of Despair",
  category: "Attack",
  stats: null,
  passive_name: null,
  passive_type: null,
  passive_desc: null,
  price_total: 2090,
  price_sell: 1430,
  sellable: 1,
  tags: null,
  image_path: "/item.png",
};

const patch: PatchSummaryDto = {
  id: "patch-1",
  label: "Patch 1",
  version: null,
  source: "test",
  source_url: null,
  published_at: null,
  captured_at: "2026-01-01T00:00:00.000Z",
  notes: null,
};

beforeEach(() => {
  jest.clearAllMocks();
  apiClient.heroesApi.list.mockResolvedValue({
    items: [hero],
    nextCursor: "next-page",
  });
  apiClient.heroesApi.getMatchups.mockResolvedValue({
    items: [],
    nextCursor: null,
  });
  apiClient.heroesApi.getCounterOptions.mockResolvedValue([]);
  apiClient.emblemsApi.list.mockResolvedValue({
    items: [emblem],
    nextCursor: null,
  });
  apiClient.itemsApi.list.mockResolvedValue({
    items: [item],
    nextCursor: null,
  });
  apiClient.patchesApi.getLatest.mockResolvedValue(patch);
  apiClient.patchesApi.getByLabel.mockResolvedValue(patch);
  apiClient.patchesApi.listChanges.mockResolvedValue({
    items: [],
    nextCursor: null,
  });
});

describe("domain read routes", () => {
  it("parses hero filters, sorting, pagination, and returns page metadata", async () => {
    const { GET } = await import("@/app/api/mlbb/heroes/route");
    const response = await GET(
      new NextRequest(
        "http://localhost/api/mlbb/heroes?roles=Marksman,Support&lanes=Gold+Lane&tiers=S,A&sort=name_asc&cursor=20&limit=25",
      ),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.nextCursor).toBe("next-page");
    expect(apiClient.heroesApi.list).toHaveBeenCalledWith({
      roles: ["Marksman", "Support"],
      lanes: ["Gold Lane"],
      tiers: ["S", "A"],
      sort: "name_asc",
      cursor: "20",
      limit: 25,
    });
  });

  it("rejects non-allowlisted hero filters", async () => {
    const { GET } = await import("@/app/api/mlbb/heroes/route");
    const response = await GET(
      new NextRequest("http://localhost/api/mlbb/heroes?roles=Invalid"),
    );

    expect(response.status).toBe(400);
    expect(apiClient.heroesApi.list).not.toHaveBeenCalled();
  });

  it("validates matchup relation type and forwards pagination", async () => {
    const { GET } = await import(
      "@/app/api/mlbb/heroes/[hero]/matchups/route"
    );
    const response = await GET(
      new NextRequest(
        "http://localhost/api/mlbb/heroes/miya/matchups?relationType=weak_against&sort=score_asc&cursor=10&limit=20",
      ),
      { params: Promise.resolve({ hero: "miya" }) },
    );

    expect(response.status).toBe(200);
    expect(apiClient.heroesApi.getMatchups).toHaveBeenCalledWith({
      heroName: "miya",
      relationType: "weak_against",
      sort: "score_asc",
      cursor: "10",
      limit: 20,
    });
  });

  it("uses the fixed counter-option contract", async () => {
    const { GET } = await import("@/app/api/mlbb/counter-picks/route");
    const response = await GET(
      new NextRequest("http://localhost/api/mlbb/counter-picks"),
    );

    expect(response.status).toBe(200);
    expect(apiClient.heroesApi.getCounterOptions).toHaveBeenCalledWith({
      limit: 200,
    });
  });

  it("parses emblem and item list contracts", async () => {
    const { GET: getEmblems } = await import("@/app/api/mlbb/emblems/route");
    const { GET: getItems } = await import("@/app/api/mlbb/items/route");
    const emblemResponse = await getEmblems(
      new NextRequest(
        "http://localhost/api/mlbb/emblems?search=one&sort=name_desc&cursor=5&limit=10",
      ),
    );
    const itemResponse = await getItems(
      new NextRequest(
        "http://localhost/api/mlbb/items?search=blade&category=Attack&sort=id_desc&cursor=3&limit=15",
      ),
    );

    expect(emblemResponse.status).toBe(200);
    expect(itemResponse.status).toBe(200);
    expect(apiClient.emblemsApi.list).toHaveBeenCalledWith({
      search: "one",
      sort: "name_desc",
      cursor: "5",
      limit: 10,
    });
    expect(apiClient.itemsApi.list).toHaveBeenCalledWith({
      search: "blade",
      category: "Attack",
      sort: "id_desc",
      cursor: "3",
      limit: 15,
    });
  });
});

describe("patch read routes", () => {
  it("keeps latest summaries detail-free by default", async () => {
    const { GET } = await import("@/app/api/mlbb/patches/latest/route");
    const response = await GET(
      new NextRequest("http://localhost/api/mlbb/patches/latest"),
    );

    expect(response.status).toBe(200);
    expect(apiClient.patchesApi.getLatest).toHaveBeenCalledWith({
      includeChanges: false,
    });
  });

  it("allows requested detail for a labeled patch", async () => {
    const { GET } = await import("@/app/api/mlbb/patches/[label]/route");
    const response = await GET(
      new NextRequest(
        "http://localhost/api/mlbb/patches/Patch%201?includeChanges=true",
      ),
      { params: Promise.resolve({ label: "Patch 1" }) },
    );

    expect(response.status).toBe(200);
    expect(apiClient.patchesApi.getByLabel).toHaveBeenCalledWith({
      label: "Patch 1",
      includeChanges: true,
    });
  });

  it("maps a missing latest patch to 404", async () => {
    apiClient.patchesApi.getLatest.mockResolvedValueOnce(null);
    const { GET } = await import("@/app/api/mlbb/patches/latest/route");
    const response = await GET(
      new NextRequest("http://localhost/api/mlbb/patches/latest"),
    );

    expect(response.status).toBe(404);
  });

  it("parses patch-change filters and release metadata", async () => {
    const { GET } = await import("@/app/api/mlbb/patches/changes/route");
    const response = await GET(
      new NextRequest(
        "http://localhost/api/mlbb/patches/changes?patchReleaseId=patch-1&subjectType=hero&subjectIdentifier=Miya&includeRelease=true&sort=created_at_asc&cursor=10&limit=20",
      ),
    );

    expect(response.status).toBe(200);
    expect(apiClient.patchesApi.listChanges).toHaveBeenCalledWith({
      patchReleaseId: "patch-1",
      subjectType: "hero",
      subjectIdentifier: "Miya",
      includeRelease: true,
      sort: "created_at_asc",
      cursor: "10",
      limit: 20,
    });
  });
});
