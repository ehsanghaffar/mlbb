import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl =
  "postgresql://postgres:postgres@127.0.0.1:5433/mlbb_test?schema=public";
const parsedDatabaseUrl = new URL(databaseUrl);

if (
  parsedDatabaseUrl.hostname !== "127.0.0.1" ||
  parsedDatabaseUrl.port !== "5433" ||
  parsedDatabaseUrl.pathname !== "/mlbb_test"
) {
  throw new Error("Integration database URL is not test-only");
}

const integrationEnv = {
  ...process.env,
  CI: "true",
  DATABASE_URL: databaseUrl,
  NODE_ENV: "test",
  TEST_DATABASE_URL: databaseUrl,
};

function run(command, args, allowFailure = false, input) {
  const result = spawnSync(command, args, {
    cwd: root,
    env: integrationEnv,
    input,
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0 && !allowFailure) {
    throw new Error(`${command} ${args.join(" ")} failed with ${result.status}`);
  }
}

function removeTestService() {
  run(
    "docker",
    ["compose", "rm", "--stop", "--force", "postgres-test"],
    true,
  );
}

removeTestService();

try {
  run("docker", [
    "compose",
    "up",
    "-d",
    "--wait",
    "--wait-timeout",
    "60",
    "postgres-test",
  ]);
  run("pnpm", ["--filter", "@mlbb/db", "db:generate"]);
  run("pnpm", [
    "--filter",
    "@mlbb/db",
    "exec",
    "prisma",
    "migrate",
    "deploy",
  ]);
  run("pnpm", ["--filter", "@mlbb/db", "test:integration"]);
  run("pnpm", ["--filter", "@mlbb/api-client", "test:integration"]);
  run(
    "pnpm",
    [
      "--filter",
      "@mlbb/db",
      "exec",
      "prisma",
      "db",
      "execute",
      "--stdin",
    ],
    false,
    "DROP SCHEMA IF EXISTS public CASCADE;\nCREATE SCHEMA public;\n",
  );
  run("pnpm", [
    "--filter",
    "@mlbb/db",
    "exec",
    "prisma",
    "migrate",
    "deploy",
  ]);
} finally {
  removeTestService();
}
