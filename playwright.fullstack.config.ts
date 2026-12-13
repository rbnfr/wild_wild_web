import { defineConfig, devices } from "@playwright/test";

// Browser tests against the real API: the export in out/ served by Apache
// with its .htaccess, PHP and MySQL (docker/compose.yml), emails in Mailpit.
//   npm run api:up && npm run api:vendor && npm run build && npm run test:fullstack
export default defineConfig({
  testDir: "./tests/fullstack",
  globalSetup: "./tests/fullstack/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: {
    baseURL: process.env.FULLSTACK_URL ?? "http://localhost:8081",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    reducedMotion: "reduce",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
