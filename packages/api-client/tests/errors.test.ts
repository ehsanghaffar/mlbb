import { describe, expect, it } from "@jest/globals";
import {
  DatabaseConflictError,
  DatabaseNotFoundError,
  DatabaseQueryError,
} from "@mlbb/db/errors";
import {
  ApiNotFoundError,
  translateDatabaseError,
} from "../src/internal/errors.ts";

describe("public error translation", () => {
  it("maps database categories without exposing database errors", () => {
    expect(translateDatabaseError(new DatabaseNotFoundError())).toBeInstanceOf(
      ApiNotFoundError,
    );
    expect(
      translateDatabaseError(new DatabaseConflictError("raw conflict")),
    ).toEqual(
      expect.objectContaining({
        code: "CONFLICT",
        message: "The request conflicts with the current resource state",
      }),
    );
    expect(translateDatabaseError(new DatabaseQueryError("raw SQL"))).toEqual(
      expect.objectContaining({
        code: "DATA_ACCESS_ERROR",
        message: "The requested data could not be accessed",
      }),
    );
  });

  it("rethrows unexpected programming errors", () => {
    const error = new Error("programming bug");
    expect(() => translateDatabaseError(error)).toThrow(error);
  });
});
