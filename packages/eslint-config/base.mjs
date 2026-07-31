import { defineConfig, globalIgnores } from "eslint/config";

const baseConfig = defineConfig([
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "dist/**",
    "next-env.d.ts",
    "node_modules/**",
  ]),
  {
    rules: {
      "no-unused-vars": "warn",
      "no-console": "off",
    },
  },
]);

export default baseConfig;
