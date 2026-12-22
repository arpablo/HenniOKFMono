import { defineConfig, devices } from "@playwright/test";

/**
 * The browser tests: the application is built and started on port 3383 with
 * the library `e2e/library/library.json` and a fresh data directory
 * `.data-e2e`. The project "setup" creates the first admin through the page
 * to sign in with the setup token, and the accounts the other tests use.
 * Chromium draws the graph with SwiftShader when no GPU is there.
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
    // A guest has been here before, so the start page does not lead to the
    // welcome page; `e2e/welcome.spec.ts` tests the first visit.
    storageState: "e2e/welcome-seen.json",
    trace: "off",
    launchOptions: { args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  projects: [
    // Before everything else: the first admin, a user, an agent with an API key.
    { name: "setup", testMatch: /\.setup\.ts/, use: { ...devices["Desktop Chrome"] } },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /(phone|styles|sources|folders|extensions|guests|visibility)\.spec\.ts/,
      dependencies: ["setup"],
    },
    // Choosing a style variant changes the layout for everyone: after all others.
    {
      name: "styles",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /styles\.spec\.ts/,
      dependencies: ["desktop", "phone"],
    },
    // Wait for the default layout to return before navigating the settings links.
    {
      name: "settings",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /(sources|folders)\.spec\.ts/,
      dependencies: ["styles"],
    },
    // An extension that is off, what guests may, or which bundles they see,
    // changes what every page shows: after all others, also after the layout
    // for everyone.
    {
      name: "extensions",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /(extensions|guests|visibility)\.spec\.ts/,
      dependencies: ["styles", "settings"],
    },
    {
      name: "phone",
      use: { ...devices["Pixel 7"] },
      testMatch: /phone\.spec\.ts/,
      dependencies: ["setup"],
    },
  ],
  webServer: {
    // Removed through Node, as cmd.exe on Windows has no rm.
    command:
      `node -e "fs.rmSync('.data-e2e', { recursive: true, force: true })"` +
      ` && next build && next start -p ${PORT}`,
    url: `http://localhost:${PORT}/`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      OKF_LIBRARY: "e2e/library/library.json",
      OKF_DATA: ".data-e2e",
      // Values only for these tests: the first admin, and the address itself.
      OKF_SETUP_TOKEN: "only-for-the-browser-tests",
      OKF_SYNC_TOKEN: "only-for-the-browser-tests-sync",
      OKF_URL: `http://localhost:${PORT}`,
      // The tests sign in more often within seconds than a human ever would.
      OKF_SIGN_IN_LIMIT: "100000",
      OKF_ACCOUNT_SIGN_IN_LIMIT: "100000",
      OKF_COMMENT_LIMIT: "100000",
      OKF_UPLOAD_LIMIT: "100000",
      OKF_SYNC_LIMIT: "100000",
    },
  },
});
