import { defineConfig, devices } from "@playwright/test";

// One worker, run in order: the coverage gate (tests/zz-coverage.spec.js)
// reads what every earlier test recorded, so it has to run last.
export default defineConfig({
  testDir: "tests",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  globalSetup: "./tests/global-setup.js",
  use: {
    baseURL: "http://localhost:4173",
  },
  // Coverage uses Chromium's built-in profiler, so Chromium is the only project.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node tests/server.js",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
});
