import { defineConfig, globalIgnores } from "eslint/config";
import baseConfig from "../../packages/eslint-config/base.mjs";
import tseslint from "typescript-eslint";

const webConfig = defineConfig([
  globalIgnores([".next/**", "out/**", "build/**", "dist/**", "node_modules/**", "*.config.*"]),
  ...baseConfig,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        browser: true,
        es2022: true,
        react: true,
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
]);

export default webConfig;