import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl =
  "postgresql://postgres:postgres@127.0.0.1:5433/mlbb_test?schema=public";
const port = 3100;
const baseUrl = `http://127.0.0.1:${port}`;
const environment = {
  ...process.env,
  AUTH_TRUST_HOST: "true",
  CI: "true",
  DATABASE_URL: databaseUrl,
  NEXT_PUBLIC_APP_URL: baseUrl,
  NODE_ENV: "production",
  PORT: String(port),
};
const checks = [
  ["/", 200],
  ["/hero-tier", 200],
  ["/heroes", 200],
  ["/heroes/Miya", 200],
  ["/counter-pick", 200],
  ["/emblem", 200],
  ["/api/mlbb/home", 200],
  ["/api/mlbb/heroes?search=miya", 200],
  ["/api/mlbb/heroes/Miya", 200],
  ["/api/mlbb/heroes/Miya/matchups?relationType=weak_against", 200],
  ["/api/mlbb/items?limit=20", 200],
  ["/api/mlbb/patches/latest", 200],
  ["/api/own/home", 200],
  ["/api/own/heroes/Miya", 200],
  ["/api/own/heroes-batch?ids=Miya", 200],
  ["/api/own/tier", 200],
  ["/api/cron/refresh-home", 401],
];

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    env: environment,
    stdio: "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with ${result.status}`);
  }
}

function removeTestService() {
  spawnSync("docker", ["compose", "rm", "--stop", "--force", "postgres-test"], {
    cwd: root,
    env: environment,
    stdio: "ignore",
  });
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/mlbb/home`);
      if (response.status < 500) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
      continue;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Preview server did not become ready");
}

async function stopServer(server) {
  if (server.exitCode !== null) return;
  server.kill("SIGTERM");
  await Promise.race([
    new Promise((resolve) => server.once("exit", resolve)),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]);
}

removeTestService();
let server;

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
  run("pnpm", ["--filter", "@mlbb/db", "exec", "prisma", "migrate", "deploy"]);
  run("pnpm", ["--filter", "@mlbb/db", "exec", "tsx", "tests/integration/seed.ts"]);

  server = spawn("pnpm", ["--filter", "web", "start"], {
    cwd: root,
    env: environment,
    stdio: "inherit",
  });

  await waitForServer();

  for (const [route, expectedStatus] of checks) {
    const response = await fetch(`${baseUrl}${route}`);
    if (response.status !== expectedStatus) {
      throw new Error(`${route} returned ${response.status}, expected ${expectedStatus}`);
    }
    console.log(`[smoke] ${response.status} ${route}`);
  }
} finally {
  if (server) await stopServer(server);
  removeTestService();
}
