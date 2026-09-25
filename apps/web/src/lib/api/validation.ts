import {
  ApiValidationError,
  type ApiErrorIssue,
} from "@mlbb/api-client";
import type { z } from "zod";

export function queryValue(
  searchParams: URLSearchParams,
  key: string,
): string | undefined {
  return searchParams.get(key) ?? undefined;
}

export function queryList(
  searchParams: URLSearchParams,
  key: string,
): string[] | undefined {
  const value = queryValue(searchParams, key);
  if (value === undefined) return undefined;

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function queryNumber(
  searchParams: URLSearchParams,
  key: string,
): number | undefined {
  const value = queryValue(searchParams, key);
  return value === undefined ? undefined : Number(value);
}

export function queryBoolean(
  searchParams: URLSearchParams,
  key: string,
): boolean | string | undefined {
  const value = queryValue(searchParams, key);
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}

export function parseRouteInput<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
): z.output<Schema> {
  const result = schema.safeParse(input);

  if (result.success) {
    return result.data;
  }

  const issues: ApiErrorIssue[] = result.error.issues.map((issue) => ({
    path: issue.path.map(String).join("."),
    message: issue.message,
  }));

  throw new ApiValidationError("Invalid request parameters", issues);
}
