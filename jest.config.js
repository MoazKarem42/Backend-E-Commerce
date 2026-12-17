const sharedConfig = {
  testEnvironment: "node",
  setupFiles: ["<rootDir>/tests/setup/env.setup.js"],//this will run before test files to prepare all setup setting 
  clearMocks: true,
  restoreMocks: true,
};

module.exports = {
  globalSetup: "<rootDir>/tests/setup/global.setup.js",
  globalTeardown: "<rootDir>/tests/setup/global.teardown.js",
  collectCoverageFrom: [
    "src/**/*.js",
    "!src/models/**",
    "!src/config/**",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html"],
  coverageThreshold: {
    global: {
      statements: 65,
      branches: 55,
      functions: 65,
      lines: 65,
    },
    "./src/helpers/": {
      statements: 90,
      branches: 85,
      functions: 90,
      lines: 90,
    },
    "./src/utils/": {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85,
    },
    "./src/services/orders.service.js": {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85,
    },
    "./src/services/carts.service.js": {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85,
    },
    "./src/services/payment.service.js": {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85,
    },
    "./src/services/auth.service.js": {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85,
    },
  },
  projects: [
    {
      ...sharedConfig,
      displayName: "unit",
      testMatch: ["<rootDir>/tests/unit/**/*.test.js"],
      setupFilesAfterEnv: ["<rootDir>/tests/setup/unit.setup.js"],
    },
    {
      ...sharedConfig,
      displayName: "integration",
      testMatch: ["<rootDir>/tests/integration/**/*.test.js"],
      setupFilesAfterEnv: ["<rootDir>/tests/setup/integration.setup.js"],
    },
  ],
};
