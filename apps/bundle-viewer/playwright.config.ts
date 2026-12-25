import { defineConfig, devices } from "@playwright/test";

/**
 * The browser tests: the application is built and started on port 3383 with
 * the library `e2e/library/library.json` and a fresh data directory
 * `.data-e2e`. The project "setup" creates the first admin through the page
 * to sign in with the setup token, and the accounts the other tests use.
 * Chromium draws the graph with SwiftShader when no GPU is there.
 *
 * `OKF_BROWSER` chooses the browser of the whole run: `chromium` by default,
 * `firefox` or `webkit`. The tests share one server and its state, so each
 * browser has a run of its own.
 */
const PORT = 3383;

const BROWSERS = {
  chromium: {
    desktop: devices["Desktop Chrome"],
    phone: devices["Pixel 7"],
    launchOptions: { args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  firefox: {
    desktop: devices["Desktop Firefox"],
    // Firefox has no mode of a mobile browser: a narrow window with touch.
    phone: {
      ...devices["Desktop Firefox"],
      viewport: { width: 412, height: 839 },
      hasTouch: true,
    },
    // The graph needs WebGL, which Firefox draws in software only when told
    // to, and on Linux only with a display (`xvfb-run`).
    launchOptions: { firefoxUserPrefs: { "webgl.force-enabled": true } },
  },
  webkit: {
    desktop: devices["Desktop Safari"],
    phone: devices["iPhone 15"],
    launchOptions: {},
  },
};

const name = process.env.OKF_BROWSER || "chromium";
if (!(name in BROWSERS)) {
  throw new Error(`OKF_BROWSER is ${name}: chromium, firefox or webkit.`);
}
const browser = BROWSERS[name as keyof typeof BROWSERS];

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
    launchOptions: browser.launchOptions,
  },
  projects: [
    // Before everything else: the first admin, a user, an agent with an API key.
    { name: "setup", testMatch: /\.setup\.ts/, use: { ...browser.desktop } },
    {
      name: "desktop",
      use: { ...browser.desktop },
      testIgnore:
        /(phone|styles|sources|git-source|service-source|folders|extensions|guests|visibility)\.spec\.ts/,
      dependencies: ["setup"],
    },
    // Choosing a style variant changes the layout for everyone: after all others.
    {
      name: "styles",
      use: { ...browser.desktop },
      testMatch: /styles\.spec\.ts/,
      dependencies: ["desktop", "phone"],
    },
    // Wait for the default layout to return before navigating the settings links.
    {
      name: "settings",
      use: { ...browser.desktop },
      testMatch: /(sources|git-source|folders)\.spec\.ts/,
      dependencies: ["styles"],
    },
    // Adds a source, which `sources.spec.ts` would count.
    {
      name: "service",
      use: { ...browser.desktop },
      testMatch: /service-source\.spec\.ts/,
      dependencies: ["settings"],
    },
    // An extension that is off, what guests may, or which bundles they see,
    // changes what every page shows: after all others, also after the layout
    // for everyone.
    {
      name: "extensions",
      use: { ...browser.desktop },
      testMatch: /(extensions|guests|visibility)\.spec\.ts/,
      dependencies: ["styles", "settings", "service"],
    },
    {
      name: "phone",
      use: { ...browser.phone },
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
      // The token of the Git source of `e2e/git-source.spec.ts`.
      OKF_SOURCE_LANTERNS: "only-for-the-browser-tests-git",
      // The token of the web service of `e2e/service-source.spec.ts`.
      OKF_SOURCE_NOTEBOOK: "only-for-the-browser-tests-service",
      // The version of the image, as "git describe" names it.
      OKF_VERSION: "v0.2.0-3-gabc1234",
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
