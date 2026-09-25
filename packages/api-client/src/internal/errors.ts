import {
  DatabaseConflictError,
  DatabaseError,
  DatabaseNotFoundError,
} from "@mlbb/db/errors";

export type ApiErrorCode =
  "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "DATA_ACCESS_ERROR";

export interface ApiErrorIssue {
  path: string;
  message: string;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly issues: readonly ApiErrorIssue[];

  constructor(
    code: ApiErrorCode,
    message: string,
    issues: readonly ApiErrorIssue[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.issues = issues;
  }
}

export class ApiValidationError extends ApiError {
  constructor(
    message = "Request validation failed",
    issues: readonly ApiErrorIssue[] = [],
  ) {
    super("VALIDATION_ERROR", message, issues);
    this.name = "ApiValidationError";
  }
}

export class ApiNotFoundError extends ApiError {
  constructor(message = "The requested resource was not found") {
    super("NOT_FOUND", message);
    this.name = "ApiNotFoundError";
  }
}

export class ApiConflictError extends ApiError {
  constructor(
    message = "The request conflicts with the current resource state",
  ) {
    super("CONFLICT", message);
    this.name = "ApiConflictError";
  }
}

export class ApiDataAccessError extends ApiError {
  constructor(message = "The requested data could not be accessed") {
    super("DATA_ACCESS_ERROR", message);
    this.name = "ApiDataAccessError";
  }
}

export function translateDatabaseError(error: unknown): ApiError {
  if (error instanceof DatabaseNotFoundError) {
    return new ApiNotFoundError();
  }

  if (error instanceof DatabaseConflictError) {
    return new ApiConflictError();
  }

  if (error instanceof DatabaseError) {
    return new ApiDataAccessError();
  }

  throw error;
}
