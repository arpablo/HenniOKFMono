import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { type Browser, expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, GUEST, accessible, agentKey } from "./accounts";

/**
 * Which bundles guests and signed-in accounts see, as the admin sets it per
 * bundle. A level changes what every request sees, so these tests run after
 * the others, one after another, and leave every bundle visible to everyone.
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

  test("finds the page in the settings, with every bundle visible to everyone", async ({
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
    await setLevel(browser, "Signed-in accounts");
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
    await expect(page.getByText("1 of")).toBeVisible();
  });

  test("sets the level on the start page of the bundle too", async ({ browser, page }) => {
    await page.goto(`/bundles/${BUNDLE}`);
    const manage = page.locator("[data-bundle-manage]");
    await expect(manage.getByRole("button", { name: "Feature on home page" })).toBeVisible();
    await manage
      .getByLabel("Who sees this bundle")
      .selectOption({ label: "Signed-in accounts" });
    await manage.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(new RegExp(`/bundles/${BUNDLE}\\?visibility=saved#manage$`));
    await expect(manage.getByRole("status")).toHaveText("Saved.");
    expect((await finds(browser, GUEST)).bundle).toBe(404);
    await accessible(page);
  });

  test("shows it to everyone again", async ({ browser }) => {
    await setLevel(browser, "Everyone");
    expect((await finds(browser, GUEST)).read).toBe(200);
  });
});
