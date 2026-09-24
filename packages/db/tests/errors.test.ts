import { describe, expect, it } from "@jest/globals";
import {
  DatabaseConflictError,
  DatabaseNotFoundError,
  translateDatabaseError,
  withDatabaseErrors,
} from "../src/errors.ts";

function knownRequestError(code: string) {
  return {
    name: "PrismaClientKnownRequestError",
    code,
    message: "Raw SQL and connection details",
  };
}

describe("database error translation", () => {
  it("maps unique and foreign-key conflicts", () => {
    expect(translateDatabaseError(knownRequestError("P2002"))).toEqual(
      expect.objectContaining({
        code: "DATABASE_CONFLICT",
      }),
    );
    expect(translateDatabaseError(knownRequestError("P2003"))).toEqual(
      expect.objectContaining({
        code: "DATABASE_CONFLICT",
      }),
    );
  });

  it("maps missing records", () => {
    expect(translateDatabaseError(knownRequestError("P2025"))).toBeInstanceOf(
      DatabaseNotFoundError,
    );
  });

  it("maps transaction write conflicts", () => {
    expect(translateDatabaseError(knownRequestError("P2034"))).toBeInstanceOf(
      DatabaseConflictError,
    );
  });

  it("hides unknown database details", async () => {
    const rawError = new Error("postgresql://user:password@example.test");

    await expect(
      withDatabaseErrors(async () => {
        throw rawError;
      }),
    ).rejects.toEqual(
      expect.objectContaining({
        code: "DATABASE_QUERY_FAILED",
        message: "Database operation failed",
      }),
    );
  });
});
