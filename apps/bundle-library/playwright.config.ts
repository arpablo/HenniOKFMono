import { defineConfig, devices } from "@playwright/test";

/**
 * The browser tests: the application is built and started on port 3383 with
 * the library `e2e/library/library.json` and a fresh data directory
 * `.data-e2e`; the first admin comes from the environment, with values only
 * for the tests. Chromium
 * draws the graph with SwiftShader when no GPU is there.
 */
const PORT = 3383;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    launchOptions: { args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /phone\.spec\.ts/ },
    { name: "phone", use: { ...devices["Pixel 7"] }, testMatch: /phone\.spec\.ts/ },
  ],
  webServer: {
    command: `rm -rf .data-e2e && next build && next start -p ${PORT}`,
    url: `http://localhost:${PORT}/`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      OKF_LIBRARY: "e2e/library/library.json",
      OKF_DATA: ".data-e2e",
      OKF_ADMIN_LOGIN: "admin",
      OKF_ADMIN_PASSWORD: "e2e-only-admin-password",
      OKF_ADMIN_NAME: "Test Admin",
    },
  },
});
