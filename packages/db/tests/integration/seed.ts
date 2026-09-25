import { closeDatabase, seedDatabase } from "./fixtures.ts";

async function main(): Promise<void> {
  await seedDatabase();
  await closeDatabase();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
