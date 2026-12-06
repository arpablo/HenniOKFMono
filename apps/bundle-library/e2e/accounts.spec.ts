import AxeBuilder from "@axe-core/playwright";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { type Page, expect, test } from "@playwright/test";

/** The admin of `playwright.config.ts`; the values exist only for the tests. */
const ADMIN = { login: "admin", password: "e2e-only-admin-password" };

async function accessible(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
}

async function signIn(page: Page, login: string, password: string, from = "/sign-in") {
  await page.goto(from);
  const form = page.getByRole("form", { name: "Sign in" });
  await form.getByLabel("Login").fill(login);
  await form.getByLabel("Password").fill(password);
  await form.getByRole("button", { name: "Sign in" }).click();
}

/** An admin creates an account; returns its login. */
async function createAccount(page: Page, role: "user" | "admin" | "agent", password?: string) {
  const login = `${role}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  await page.goto("/admin/accounts");
  const form = page.getByRole("form", { name: "Create account" });
  await form.getByLabel("Login").fill(login);
  await form.getByLabel("Name").fill(`Test ${role}`);
  await form.getByLabel("Role").selectOption(role);
  if (password) await form.getByLabel("Password").fill(password);
  await form.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator('.okf-notice[data-kind="done"]')).toContainText(
    "The account is created.",
  );
  return login;
}

test.describe("accounts", () => {
  test("reading needs no account; the sign-in page is accessible", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    await expect(page.locator("#comments")).toContainText("Sign in to read and write comments");
    await page.getByRole("link", { name: "Sign in" }).first().click();
    await expect(page).toHaveURL(/\/sign-in/);
    await accessible(page);
  });

  test("a wrong password is refused", async ({ page }) => {
    await signIn(page, ADMIN.login, "not-the-password");
    await expect(page.locator(".okf-notice")).toContainText("Login or password is wrong.");
  });

  test("the pages of accounts need the right role", async ({ page }) => {
    const response = await page.goto("/admin/accounts");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin%2Faccounts/);
    expect(response?.status()).toBe(200);
  });

  test("an admin creates a user, who comments on a page", async ({ page, browser }) => {
    await signIn(page, ADMIN.login, ADMIN.password);
    await expect(page.getByText("Test Admin")).toBeVisible();
    const login = await createAccount(page, "user", "a-user-password-1");
    await accessible(page);

    const other = await browser.newContext();
    const reader = await other.newPage();
    await signIn(
      reader,
      login,
      "a-user-password-1",
      "/sign-in?next=%2Fbundles%2Flamp-manual%2Fread%2Fguide%2Fcare",
    );
    await expect(reader).toHaveURL(/\/read\/guide\/care$/);
    const write = reader.getByRole("form", { name: "Your comment" });
    await write.getByRole("textbox").fill("The shade is <b>loose</b>.\nSecond line.");
    await write.getByRole("button").click();
    const comment = reader.locator(".okf-comment").filter({ hasText: "loose" });
    await expect(comment.locator(".okf-comment__body")).toHaveText(
      "The shade is <b>loose</b>.\nSecond line.",
    );
    await accessible(reader);
    // A user has no page of accounts.
    const denied = await reader.goto("/admin/accounts");
    expect(denied?.status()).toBe(404);
    await other.close();

    // The admin sees the comment and may remove it.
    await page.goto("/bundles/lamp-manual/read/guide/care");
    const seen = page.locator(".okf-comment").filter({ hasText: "loose" });
    await expect(seen).toBeVisible();
    await seen.getByRole("button", { name: "Remove" }).click();
    await expect(page.locator(".okf-comment").filter({ hasText: "loose" })).toHaveCount(0);
  });

  test("an agent gets a token and reads over MCP", async ({ page, baseURL }) => {
    await signIn(page, ADMIN.login, ADMIN.password);
    await expect(page.getByText("Test Admin")).toBeVisible();
    const login = await createAccount(page, "agent");
    await page
      .getByRole("row")
      .filter({ hasText: login })
      .getByRole("link", { name: "Access tokens" })
      .click();
    await page.getByLabel("Name of the token").fill("e2e");
    await page.getByRole("button", { name: "Issue token" }).click();
    const token = (await page.locator("code[data-token]").textContent())?.trim() ?? "";
    expect(token).toMatch(/^okfa_/);
    await accessible(page);

    const endpoint = new URL("/api/mcp", baseURL);
    const refused = await fetch(endpoint, { method: "POST", body: "{}" });
    expect(refused.status).toBe(401);

    const client = new Client(
      { name: "e2e", version: "1" },
      { versionNegotiation: { mode: { pin: "2026-07-28" } } },
    );
    await client.connect(
      new StreamableHTTPClientTransport(endpoint, {
        authProvider: { token: async () => token },
      }),
    );
    const found = await client.callTool({ name: "search", arguments: { query: "shade" } });
    expect(JSON.stringify(found.structuredContent)).toContain("guide/setup");
    await client.close();
  });
});
