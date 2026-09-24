import { defineConfig, globalIgnores } from "eslint/config";
import baseConfig from "../../packages/eslint-config/base.mjs";
import tseslint from "typescript-eslint";

const uiConfig = defineConfig([
  globalIgnores(["dist/**", "node_modules/**", "*.config.*"]),
  ...baseConfig,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        node: true,
        es2022: true,
        browser: true,
        react: true,
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
]);

export default uiConfig;