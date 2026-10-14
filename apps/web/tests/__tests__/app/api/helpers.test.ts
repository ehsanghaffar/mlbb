import { describe, expect, it, jest } from "@jest/globals";
import {
  heroBatchInputSchema,
  heroListInputSchema,
  patchLatestInputSchema,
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
    constructor(
      message = "Request validation failed",
      issues: { path: string; message: string }[] = [],
    ) {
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
  };
});

async function loadHelpers() {
  return {
    ...(await import("@/lib/api/validation")),
    ...(await import("@/lib/api/response")),
  };
}

async function loadApiErrors() {
  return import("@mlbb/api-client");
}

describe("route input validation", () => {
  it("uses contract schemas for scalar, list, and boolean transport values", async () => {
    const { parseRouteInput, queryList, queryNumber } = await loadHelpers();

    expect(
      parseRouteInput(heroListInputSchema, {
        roles: queryList(new URLSearchParams("roles=Tank,Support"), "roles"),
        limit: queryNumber(new URLSearchParams("limit=25"), "limit"),
      }),
    ).toMatchObject({ roles: ["Tank", "Support"], limit: 25 });
  });

  it("rejects invalid contract values with structured issues", async () => {
    const { parseRouteInput, queryBoolean } = await loadHelpers();

    expect(() =>
      parseRouteInput(patchLatestInputSchema, {
        includeChanges: queryBoolean(
          new URLSearchParams("includeChanges=yes"),
          "includeChanges",
        ),
      }),
    ).toThrow("Invalid request parameters");
  });

  it("enforces the shared 50-name batch limit", async () => {
    const { parseRouteInput } = await loadHelpers();
    const names = Array.from({ length: 51 }, (_, index) => `hero-${index}`);

    expect(() => parseRouteInput(heroBatchInputSchema, { names })).toThrow(
      "Invalid request parameters",
    );
  });
});

describe("route error mapping", () => {
  it("maps validation, not-found, conflict, and data-access errors", async () => {
    const { routeErrorResponse } = await loadHelpers();
    const {
      ApiConflictError,
      ApiDataAccessError,
      ApiNotFoundError,
      ApiValidationError,
    } = await loadApiErrors();

    const validation = routeErrorResponse(
      new ApiValidationError("raw database detail", [
        { path: "limit", message: "Too small" },
      ]),
    );
    const missing = routeErrorResponse(new ApiNotFoundError("raw missing detail"));
    const conflict = routeErrorResponse(new ApiConflictError("raw conflict detail"));
    const dataAccess = routeErrorResponse(
      new ApiDataAccessError("raw database connection detail"),
    );

    expect(validation.status).toBe(400);
    expect(missing.status).toBe(404);
    expect(conflict.status).toBe(409);
    expect(dataAccess.status).toBe(500);
    expect(await validation.json()).toMatchObject({
      success: false,
      code: "VALIDATION_ERROR",
      error: "Invalid request parameters",
      issues: [{ path: "limit", message: "Too small" }],
    });
    expect(JSON.stringify(await missing.json())).not.toContain("raw missing");
    expect(JSON.stringify(await conflict.json())).not.toContain("raw conflict");
    expect(JSON.stringify(await dataAccess.json())).not.toContain("database");
  });

  it("maps rate-limited responses to HTTP 429", async () => {
    const { routeProblem } = await loadHelpers();
    const response = routeProblem("RATE_LIMITED");
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({
      success: false,
      code: "RATE_LIMITED",
    });
  });

  it("hides unknown exception messages", async () => {
    const { routeErrorResponse } = await loadHelpers();
    const logged = jest.spyOn(console, "error").mockImplementation(() => undefined);
    const response = routeErrorResponse(new Error("sensitive database message"));
    const payload = await response.json();

    expect(response.status).toBe(500);
    expect(payload).toEqual({
      success: false,
      code: "INTERNAL_ERROR",
      error: "Internal server error",
    });
    expect(logged).toHaveBeenCalled();
    logged.mockRestore();
  });
});
