import { describe, expect, it } from "@jest/globals";
import { CURSOR_MAX_LENGTH } from "../src/contracts/index.ts";
import { decodeCursor, encodeCursor } from "../src/internal/cursor.ts";
import { ApiValidationError } from "../src/internal/errors.ts";

describe("cursor codec", () => {
  it("round-trips numeric and string positions deterministically", () => {
    const numeric = { id: 42 };
    const string = { id: "release-42" };

    expect(decodeCursor(encodeCursor(numeric))).toEqual(numeric);
    expect(decodeCursor(encodeCursor(string))).toEqual(string);
    expect(encodeCursor(numeric)).toBe(encodeCursor(numeric));
  });

  it("rejects malformed and non-canonical cursors", () => {
    expect(() => decodeCursor("not-a-cursor")).toThrow(ApiValidationError);
    expect(() => decodeCursor(` ${encodeCursor({ id: 42 })} `)).toThrow(
      ApiValidationError,
    );
    const padded = Buffer.from(JSON.stringify({ id: 4242 }), "utf8").toString(
      "base64",
    );
    expect(() => decodeCursor(padded)).toThrow(ApiValidationError);
  });

  it("rejects oversized cursors", () => {
    expect(() => decodeCursor("a".repeat(CURSOR_MAX_LENGTH + 1))).toThrow(
      ApiValidationError,
    );
  });

  it("rejects Prisma-shaped cursor objects", () => {
    expect(() =>
      encodeCursor({ id: 42, orderBy: { score: "desc" } } as never),
    ).toThrow(ApiValidationError);
  });
});
