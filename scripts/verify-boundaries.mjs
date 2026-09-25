import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const sourceExtensions = new Set([".js", ".mjs", ".ts", ".tsx"]);
const ignoredDirectories = new Set([
  ".next",
  "coverage",
  "dist",
  "node_modules",
  "out",
]);

export function getModuleSpecifiers(source) {
  const specifiers = new Set();
  const patterns = [
    /(?:from\s*|import\s*\(|require\s*\()\s*["']([^"']+)["']/g,
    /(?:^|\n)\s*import\s*["']([^"']+)["']/g,
  ];

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      specifiers.add(match[1]);
    }
  }

  return [...specifiers];
}

export function inspectSource(filePath, source) {
  const violations = [];
  const isClient = /^\s*["']use client["']/.test(source);

  for (const specifier of getModuleSpecifiers(source)) {
    const isDatabaseImport =
      specifier === "@mlbb/db" ||
      specifier.startsWith("@mlbb/db/") ||
      specifier.startsWith("@prisma/") ||
      specifier === "prisma" ||
      specifier.startsWith("prisma/");

    if (isDatabaseImport) {
      violations.push(`${filePath}: forbidden database import ${specifier}`);
    }

    if (isClient && specifier === "@mlbb/api-client") {
      violations.push(
        `${filePath}: client modules must import only @mlbb/api-client/contracts`,
      );
    }
  }

  return violations;
}

function collectSourceFiles(directory) {
  if (!fs.existsSync(directory)) return [];

  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      return ignoredDirectories.has(entry.name)
        ? []
        : collectSourceFiles(entryPath);
    }

    return sourceExtensions.has(path.extname(entry.name)) ? [entryPath] : [];
  });
}

export function verifyBoundaries(root = process.cwd()) {
  const violations = [];
  const webPackagePath = path.join(root, "apps/web/package.json");
  const webPackage = JSON.parse(fs.readFileSync(webPackagePath, "utf8"));
  const dbPackagePath = path.join(root, "packages/db/package.json");
  const dbPackage = JSON.parse(fs.readFileSync(dbPackagePath, "utf8"));
  const sharedPackagePath = path.join(root, "packages/shared/package.json");
  const sharedPackage = JSON.parse(fs.readFileSync(sharedPackagePath, "utf8"));
  const turboConfigPath = path.join(root, "turbo.json");
  const turboConfig = JSON.parse(fs.readFileSync(turboConfigPath, "utf8"));
  const vercelConfigPath = path.join(root, "apps/web/vercel.json");
  const vercelConfig = JSON.parse(fs.readFileSync(vercelConfigPath, "utf8"));
  const nextConfigPath = path.join(root, "apps/web/next.config.ts");
  const nextConfig = fs.readFileSync(nextConfigPath, "utf8");
  const allowedDbExports = new Set([
    "./errors",
    "./queries/heroes",
    "./queries/statistics",
    "./queries/emblems",
    "./queries/items",
    "./queries/patches",
    "./queries/types",
  ]);

  if (webPackage.dependencies?.["@mlbb/db"]) {
    violations.push("apps/web/package.json: @mlbb/db must not be declared");
  }

  if (dbPackage.dependencies?.["@mlbb/shared"]) {
    violations.push("packages/db/package.json: @mlbb/shared must not be declared");
  }

  for (const exportPath of Object.keys(dbPackage.exports ?? {})) {
    if (!allowedDbExports.has(exportPath)) {
      violations.push(
        `packages/db/package.json: forbidden public export ${exportPath}`,
      );
    }
  }

  const requireFromApiClient = createRequire(
    path.join(root, "packages/api-client/package.json"),
  );

  for (const exportPath of allowedDbExports) {
    const packageExport = `@mlbb/db/${exportPath.slice(2)}`;

    try {
      requireFromApiClient.resolve(packageExport);
    } catch {
      violations.push(
        `packages/db/package.json: approved export does not resolve ${exportPath}`,
      );
    }
  }

  for (const exportPath of Object.keys(sharedPackage.exports ?? {})) {
    if (exportPath === "./types" || exportPath.startsWith("./types/")) {
      violations.push(
        `packages/shared/package.json: forbidden database-era export ${exportPath}`,
      );
    }
  }

  const webBuildDependencies =
    turboConfig.tasks?.["@mlbb/web#build"]?.dependsOn ?? [];

  if (!webBuildDependencies.includes("@mlbb/db#build")) {
    violations.push(
      "turbo.json: @mlbb/web#build must depend on @mlbb/db#build",
    );
  }

  if (vercelConfig.buildCommand !== "turbo run build") {
    violations.push(
      "apps/web/vercel.json: buildCommand must use the root Turbo build path",
    );
  }

  for (const packageName of ["@mlbb/api-client", "@mlbb/db"]) {
    if (!nextConfig.includes(`\"${packageName}\"`)) {
      violations.push(
        `apps/web/next.config.ts: ${packageName} must be transpiled`,
      );
    }
  }

  const forbiddenPaths = [
    "packages/db/src/actions/own-api.actions.ts",
    "packages/shared/src/types/mlbb-data.ts",
    "packages/shared/src/types/prisma.ts",
  ];

  for (const relativePath of forbiddenPaths) {
    if (fs.existsSync(path.join(root, relativePath))) {
      violations.push(`${relativePath}: legacy file must not exist`);
    }
  }

  const webSourceFiles = [
    ...collectSourceFiles(path.join(root, "apps/web/src")),
    ...collectSourceFiles(path.join(root, "apps/web/tests")),
  ];

  for (const filePath of webSourceFiles) {
    const source = fs.readFileSync(filePath, "utf8");
    const relativePath = path.relative(root, filePath);
    violations.push(...inspectSource(relativePath, source));
  }

  return violations;
}

function run() {
  const violations = verifyBoundaries();

  if (violations.length > 0) {
    for (const violation of violations) {
      console.error(`[boundary] ${violation}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log("[boundary] Web dependency boundaries verified");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run();
}
