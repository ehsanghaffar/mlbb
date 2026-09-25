import { z } from "zod";
import { CURSOR_MAX_LENGTH, cursorSchema } from "../contracts/common.ts";
import { ApiValidationError } from "./errors.ts";

export const cursorPositionSchema = z.union([
  z.strictObject({ id: z.number().int().positive() }),
  z.strictObject({ id: z.string().min(1).max(200) }),
]);

export type CursorPosition = z.output<typeof cursorPositionSchema>;

export function encodeCursor(position: CursorPosition): string {
  const parsedPosition = cursorPositionSchema.safeParse(position);

  if (!parsedPosition.success) {
    throw new ApiValidationError("Cursor position is invalid");
  }

  const encoded = Buffer.from(
    JSON.stringify(parsedPosition.data),
    "utf8",
  ).toString("base64url");

  if (encoded.length > CURSOR_MAX_LENGTH) {
    throw new ApiValidationError("Cursor is too large");
  }

  return encoded;
}

export function decodeCursor<T extends CursorPosition>(cursor: string): T {
  const parsedCursor = cursorSchema.safeParse(cursor);

  if (!parsedCursor.success || parsedCursor.data !== cursor) {
    throw new ApiValidationError("Cursor is invalid");
  }

  try {
    const decoded = Buffer.from(parsedCursor.data, "base64url").toString(
      "utf8",
    );
    const position = cursorPositionSchema.parse(JSON.parse(decoded));

    if (encodeCursor(position) !== parsedCursor.data) {
      throw new ApiValidationError("Cursor is invalid");
    }

    return position as T;
  } catch (error) {
    if (error instanceof ApiValidationError) throw error;
    throw new ApiValidationError("Cursor is invalid");
  }
}
