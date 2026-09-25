import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  inspectSource,
  verifyBoundaries,
} from "./verify-boundaries.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("allows client-safe api contracts", () => {
  const source = `"use client";\nimport type { HeroSummaryDto } from "@mlbb/api-client/contracts";`;
  assert.deepEqual(inspectSource("allowed.tsx", source), []);
});

test("allows server api-client runtime imports", () => {
  const source = `import { heroesApi } from "@mlbb/api-client";`;
  assert.deepEqual(inspectSource("server.ts", source), []);
});

test("rejects direct database and Prisma imports", () => {
  assert.equal(
    inspectSource(
      "database.ts",
      `import { prisma } from "@mlbb/db/client";`,
    ).length,
    1,
  );
  assert.equal(
    inspectSource(
      "prisma.ts",
      `import { PrismaClient } from "@prisma/client";`,
    ).length,
    1,
  );
});

test("rejects the server runtime entry in client modules", () => {
  const source = `"use client";\nimport { heroesApi } from "@mlbb/api-client";`;
  assert.equal(inspectSource("client.ts", source).length, 1);
});

test("verifies the current web dependency graph", () => {
  assert.deepEqual(verifyBoundaries(root), []);
});
