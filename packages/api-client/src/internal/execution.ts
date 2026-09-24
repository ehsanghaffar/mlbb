import { translateDatabaseError } from "./errors.ts";

export async function executeDatabaseRead<T>(
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw translateDatabaseError(error);
  }
}
