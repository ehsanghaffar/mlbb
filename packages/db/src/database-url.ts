type DatabaseEnvironment = Record<string, string | undefined>

export function getRuntimeDatabaseUrl(
  environment: DatabaseEnvironment = process.env,
): string {
  const url =
    environment.MLBB_DATABASE_POSTGRES_URL || environment.DATABASE_URL

  if (!url) {
    throw new Error(
      "Database connection URL is not configured. Set MLBB_DATABASE_POSTGRES_URL or DATABASE_URL in the environment (see .env.example) before querying the database.",
    )
  }

  return url
}

export function getPrismaDatabaseUrl(
  environment: DatabaseEnvironment = process.env,
): string {
  return (
    environment.MLBB_DATABASE_POSTGRES_URL ??
    environment.MLBB_DATABASE_PRISMA_DATABASE_URL ??
    environment.DATABASE_URL ??
    ""
  )
}
