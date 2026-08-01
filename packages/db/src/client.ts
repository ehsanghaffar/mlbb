import fs from "node:fs";
import path from "node:path";
import { config as loadEnv } from "dotenv";
import { PrismaClient } from "./generated/client/index.js";

function findRepoRoot(): string {
	let dir = process.cwd();
	for (let i = 0; i < 5; i++) {
		if (fs.existsSync(path.join(dir, ".env"))) return dir;
		const parent = path.dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	return process.cwd();
}

const repoRoot = findRepoRoot();

loadEnv({
	path: [".env.development.local", ".env.local", ".env"].map((f) =>
		path.join(repoRoot, f)
	),
});

const prismaClientSingleton = () => {
	return new PrismaClient();
};

declare const globalThis: {
	prismaGlobal?: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;
