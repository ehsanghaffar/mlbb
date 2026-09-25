import nextConfig from "@mlbb/eslint-config/next";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  ...nextConfig,
  globalIgnores(["coverage/**"]),
  {
    files: ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@mlbb/db",
                "@mlbb/db/*",
                "@prisma/*",
                "prisma",
                "prisma/*",
              ],
              message:
                "Web code must use @mlbb/api-client instead of direct database or Prisma imports.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@mlbb/api-client",
              message:
                "Client components must import only @mlbb/api-client/contracts.",
            },
          ],
          patterns: [
            {
              group: [
                "@mlbb/db",
                "@mlbb/db/*",
                "@prisma/*",
                "prisma",
                "prisma/*",
              ],
              message:
                "Web code must use @mlbb/api-client instead of direct database or Prisma imports.",
            },
          ],
        },
      ],
    },
  },
]);
