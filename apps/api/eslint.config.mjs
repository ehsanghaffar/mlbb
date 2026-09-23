import { defineConfig, globalIgnores } from "eslint/config";
import baseConfig from "../../packages/eslint-config/base.mjs";
import tseslint from "typescript-eslint";

const apiConfig = defineConfig([
  globalIgnores(["dist/**", "node_modules/**", "*.config.*"]),
  ...baseConfig,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        node: true,
        es2022: true,
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
]);

export default apiConfig;