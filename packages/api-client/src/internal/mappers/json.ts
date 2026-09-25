import type { JsonValue } from "../../contracts/common.ts";
import { ApiValidationError } from "../errors.ts";

export function mapJsonStringArray(value: unknown): string[] {
  let candidate = value;

  if (typeof value === "string") {
    try {
      candidate = JSON.parse(value);
    } catch {
      return [];
    }
  }

  const parsed = toReadJsonValue(candidate);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (item) =>
        typeof item === "string" ||
        typeof item === "number" ||
        typeof item === "boolean",
    )
    .map(String);
}

export function toReadJsonValue(value: unknown): JsonValue {
  return convertReadValue(value, new WeakSet<object>());
}

export function parseJsonWriteValue(
  value: unknown,
  path = "value",
  seen = new WeakSet<object>(),
): JsonValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new ApiValidationError("JSON numbers must be finite", [
        { path, message: "Invalid number" },
      ]);
    }
    return value;
  }

  if (Array.isArray(value)) {
    if (seen.has(value)) {
      throw new ApiValidationError("JSON values cannot be circular", [
        { path, message: "Circular value" },
      ]);
    }

    seen.add(value);
    const result = value.map((item, index) =>
      parseJsonWriteValue(item, `${path}[${index}]`, seen),
    );
    seen.delete(value);
    return result;
  }

  if (isJsonObject(value)) {
    if (seen.has(value)) {
      throw new ApiValidationError("JSON values cannot be circular", [
        { path, message: "Circular value" },
      ]);
    }

    seen.add(value);
    const result: { [key: string]: JsonValue } = {};
    for (const [key, item] of Object.entries(value)) {
      result[key] = parseJsonWriteValue(item, `${path}.${key}`, seen);
    }
    seen.delete(value);
    return result;
  }

  throw new ApiValidationError("Value is not valid JSON", [
    { path, message: "Unsupported value" },
  ]);
}

function convertReadValue(value: unknown, seen: WeakSet<object>): JsonValue {
  if (value === null) return null;
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "bigint") return value.toString();
  if (
    typeof value === "undefined" ||
    typeof value === "function" ||
    typeof value === "symbol"
  ) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }

  if (seen.has(value)) return null;

  seen.add(value);
  const result = Array.isArray(value)
    ? value.map((item) => convertReadValue(item, seen))
    : isJsonObject(value)
      ? Object.fromEntries(
          Object.entries(value).map(([key, item]) => [
            key,
            convertReadValue(item, seen),
          ]),
        )
      : null;
  seen.delete(value);
  return result;
}

function isJsonObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
