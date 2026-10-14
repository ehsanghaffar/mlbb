import {
  ApiConflictError,
  ApiDataAccessError,
  ApiNotFoundError,
  ApiValidationError,
  type ApiErrorCode,
  type ApiErrorIssue,
} from "@mlbb/api-client";
import { NextResponse } from "next/server";

export type RouteErrorCode =
  | ApiErrorCode
  | "INTERNAL_ERROR"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "AI_NOT_CONFIGURED"
  | "AI_TIMEOUT"
  | "AI_UNAVAILABLE";

export interface RouteSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface RouteProblem {
  success: false;
  code: RouteErrorCode;
  error: string;
  issues?: readonly ApiErrorIssue[];
}

const statusByCode: Record<RouteErrorCode, number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  DATA_ACCESS_ERROR: 500,
  INTERNAL_ERROR: 500,
  UNAUTHORIZED: 401,
  RATE_LIMITED: 429,
  AI_NOT_CONFIGURED: 503,
  AI_TIMEOUT: 504,
  AI_UNAVAILABLE: 502,
};

const safeMessageByCode: Record<RouteErrorCode, string> = {
  VALIDATION_ERROR: "Invalid request parameters",
  NOT_FOUND: "Resource not found",
  CONFLICT: "Request conflict",
  DATA_ACCESS_ERROR: "Internal server error",
  INTERNAL_ERROR: "Internal server error",
  UNAUTHORIZED: "Unauthorized",
  RATE_LIMITED: "Too many requests. Please try again shortly.",
  AI_NOT_CONFIGURED: "AI chat is not available",
  AI_TIMEOUT: "AI response timed out",
  AI_UNAVAILABLE: "AI service is temporarily unavailable",
};

export function routeSuccess<T>(
  data: T,
  options: { message?: string; status?: number } = {},
): NextResponse<RouteSuccess<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(options.message ? { message: options.message } : {}),
    },
    { status: options.status ?? 200 },
  );
}

export function routeProblem(
  code: RouteErrorCode,
  options: {
    message?: string;
    issues?: readonly ApiErrorIssue[];
    headers?: HeadersInit;
  } = {},
): NextResponse<RouteProblem> {
  return NextResponse.json(
    {
      success: false,
      code,
      error: options.message ?? safeMessageByCode[code],
      ...(options.issues ? { issues: options.issues } : {}),
    },
    { status: statusByCode[code], headers: options.headers },
  );
}

export function routeErrorResponse(error: unknown): NextResponse<RouteProblem> {
  if (error instanceof ApiValidationError) {
    return routeProblem("VALIDATION_ERROR", { issues: error.issues });
  }

  if (error instanceof ApiNotFoundError) {
    return routeProblem("NOT_FOUND");
  }

  if (error instanceof ApiConflictError) {
    return routeProblem("CONFLICT");
  }

  if (!(error instanceof ApiDataAccessError)) {
    console.error("[API] Unhandled route error", error);
  }

  return routeProblem(
    error instanceof ApiDataAccessError
      ? "DATA_ACCESS_ERROR"
      : "INTERNAL_ERROR",
  );
}

export async function executeRoute<T>(
  operation: () => Promise<T>,
  options: { message?: string; status?: number } = {},
): Promise<NextResponse<RouteSuccess<T> | RouteProblem>> {
  try {
    return routeSuccess(await operation(), options);
  } catch (error) {
    return routeErrorResponse(error);
  }
}
