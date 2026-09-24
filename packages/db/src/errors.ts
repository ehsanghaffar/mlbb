export type DatabaseErrorCode =
  "DATABASE_NOT_FOUND" | "DATABASE_CONFLICT" | "DATABASE_QUERY_FAILED";

export class DatabaseError extends Error {
  readonly code: DatabaseErrorCode;

  constructor(code: DatabaseErrorCode, message: string) {
    super(message);
    this.name = "DatabaseError";
    this.code = code;
  }
}

export class DatabaseNotFoundError extends DatabaseError {
  constructor() {
    super("DATABASE_NOT_FOUND", "The requested database record was not found");
    this.name = "DatabaseNotFoundError";
  }
}

export class DatabaseConflictError extends DatabaseError {
  constructor(message: string) {
    super("DATABASE_CONFLICT", message);
    this.name = "DatabaseConflictError";
  }
}

export class DatabaseQueryError extends DatabaseError {
  constructor(message = "Database operation failed") {
    super("DATABASE_QUERY_FAILED", message);
    this.name = "DatabaseQueryError";
  }
}

function isPrismaKnownRequestError(
  error: unknown,
): error is { name: "PrismaClientKnownRequestError"; code: string } {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { name?: unknown; code?: unknown };
  return (
    candidate.name === "PrismaClientKnownRequestError" &&
    typeof candidate.code === "string"
  );
}

export function translateDatabaseError(error: unknown): DatabaseError {
  if (error instanceof DatabaseError) return error;

  if (isPrismaKnownRequestError(error)) {
    if (error.code === "P2025") return new DatabaseNotFoundError();
    if (error.code === "P2002") {
      return new DatabaseConflictError(
        "A record with the same unique value already exists",
      );
    }
    if (error.code === "P2003") {
      return new DatabaseConflictError("A related database record is missing");
    }
    if (error.code === "P2034") {
      return new DatabaseConflictError(
        "The database operation conflicted with another transaction",
      );
    }
  }

  return new DatabaseQueryError();
}

export async function withDatabaseErrors<T>(
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw translateDatabaseError(error);
  }
}
