import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { type Browser, expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, GUEST, accessible, agentKey } from "./accounts";

/**
 * Which bundles guests and signed-in accounts see, as the admin sets it per
 * bundle. A new bundle is seen by everyone until the admin hides it, as the
 * setup checks. A level changes what every
 * request sees, so these tests run after the others, one after another,
 * and leave every bundle visible to everyone.
 */

test.describe.configure({ mode: "serial" });

const VISIBILITY = "/settings/visibility";
const BUNDLE = "garden-guide";
const TITLE = "Garden Guide";
const PAGE = `/bundles/${BUNDLE}/read/watering`;

/** Sets the level of the garden guide on the page of the admin. */
async function setLevel(browser: Browser, level: string) {
  const context = await browser.newContext({ storageState: AS_ADMIN });
  const page = await context.newPage();
  await page.goto(VISIBILITY);
  await page.getByLabel(`Who sees ${TITLE}`).selectOption({ label: level });
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await context.close();
}

/** What an account (or a guest) finds of the garden guide in the pages and the search. */
async function finds(browser: Browser, storageState: string) {
  const context = await browser.newContext({ storageState });
  const page = await context.newPage();
  const bundle = await page.goto(`/bundles/${BUNDLE}`);
  const read = await context.request.get(PAGE);
  await page.goto("/");
  const home = (await page.locator("#content").textContent()) ?? "";
  const search = await context.request.get("/api/search?q=water");
  const hits = JSON.stringify(await search.json());
  await context.close();
  return {
    bundle: bundle?.status(),
    read: read.status(),
    home: home.includes(TITLE),
    search: hits.includes(BUNDLE),
  };
}

/** Whether the agent finds the garden guide over MCP. */
async function agentFinds(baseURL: string) {
  const client = new Client({ name: "e2e", version: "1" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL("/mcp", baseURL), {
      authProvider: { token: async () => agentKey() },
    }),
  );
  const found = await client.callTool({ name: "search", arguments: { query: "water" } });
  await client.close();
  return JSON.stringify(found.structuredContent).includes(BUNDLE);
}

test("a guest and a user do not reach the visibility of bundles", async ({ page, browser }) => {
  await page.goto(VISIBILITY);
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  const user = await browser.newContext({ storageState: AS_USER });
  const other = await user.newPage();
  await other.goto(VISIBILITY);
  await expect(other).toHaveURL(/\/$/);
  await user.close();
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test.afterAll(async ({ browser }) => {
    // Back to the default, should a test stop halfway.
    await setLevel(browser, "Everyone");
  });

  test("finds the page in the settings, with every bundle seen by everyone", async ({
    page,
  }) => {
    await page.goto("/settings");
    await page
      .getByRole("main")
      .getByRole("link", { name: /^Visibility of bundles/ })
      .click();
    await expect(page).toHaveURL(new RegExp(`${VISIBILITY}$`));
    await expect(page.locator("h1")).toHaveText("Visibility of bundles");
    await expect(page.locator(`[data-visibility-bundle="${BUNDLE}"]`)).toHaveAttribute(
      "data-level",
      "everyone",
    );
    await expect(page.locator('[data-level]:not([data-level="everyone"])')).toHaveCount(0);
    await accessible(page);
  });

  test("hides a bundle from guests, not from users and agents", async ({
    browser,
    baseURL,
  }) => {
    expect(await finds(browser, GUEST)).toEqual({
      bundle: 200,
      read: 200,
      home: true,
      search: true,
    });
    // A guest has the reader of a map open while the admin hides the bundle.
    const context = await browser.newContext({ storageState: GUEST });
    const reader = await context.newPage();
    await reader.goto(`/bundles/${BUNDLE}/reader/first-spring`);
    await setLevel(browser, "Signed-in accounts");
    await reader.getByRole("button", { name: "Prune the roses" }).click();
    await expect(reader.locator("article").getByRole("alert")).toBeVisible();
    await expect(reader.getByText("Cut each shoot")).toHaveCount(0);
    await context.close();
    expect(await finds(browser, GUEST)).toEqual({
      bundle: 404,
      read: 404,
      home: false,
      search: false,
    });
    expect(await finds(browser, AS_USER)).toEqual({
      bundle: 200,
      read: 200,
      home: true,
      search: true,
    });
    expect(await agentFinds(baseURL!)).toBe(true);
  });

  test("hides a bundle from everyone but the admins", async ({ browser, baseURL, page }) => {
    await setLevel(browser, "Admins only");
    expect((await finds(browser, AS_USER)).read).toBe(404);
    expect((await finds(browser, AS_USER)).search).toBe(false);
    expect(await agentFinds(baseURL!)).toBe(false);
    expect((await finds(browser, AS_ADMIN)).read).toBe(200);
    await page.goto(VISIBILITY);
    await expect(page.getByText(/^\d+ of \d+ bundles are released\.$/)).toBeVisible();
    await expect(page.locator('[data-level="admin"]')).toHaveCount(1);
    // The folder Garden still names the bundle, which a reader must not learn there.
    for (const storageState of [GUEST, AS_USER]) {
      const context = await browser.newContext({ storageState });
      const about = await (await context.request.get("/about")).text();
      expect(about).toContain("Garden");
      expect(about).not.toContain(BUNDLE);
      await context.close();
    }
  });

  test("leaves the level to the settings, not the start page", async ({ page }) => {
    await page.goto(`/bundles/${BUNDLE}`);
    await expect(
      page.getByRole("button", { name: "Feature on home page", exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Who sees this bundle")).toHaveCount(0);
    await accessible(page);
  });

  test("shows it to everyone again", async ({ browser }) => {
    await setLevel(browser, "Everyone");
    expect((await finds(browser, GUEST)).read).toBe(200);
  });
});
