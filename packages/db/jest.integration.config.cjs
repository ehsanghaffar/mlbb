const baseConfig = require("./jest.config.cjs");

module.exports = {
  ...baseConfig,
  extensionsToTreatAsEsm: [".ts"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "<rootDir>/tsconfig.json",
        useESM: true,
      },
    ],
  },
  testMatch: ["<rootDir>/tests/integration/**/*.test.ts"],
  testPathIgnorePatterns: [],
  setupFiles: ["<rootDir>/tests/integration/setup.ts"],
  testTimeout: 30000,
  maxWorkers: 1,
};
