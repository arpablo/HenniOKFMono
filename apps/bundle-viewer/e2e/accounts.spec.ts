import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { Client as LegacyClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport as LegacyTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, test } from "@playwright/test";
import {
  ACCOUNTS,
  AS_ADMIN,
  AS_AGENT,
  AS_USER,
  READ,
  accessible,
  agentKey,
  signIn,
} from "./accounts";

/** Signing in, the roles, comments and MCP, on the accounts of `accounts.setup.ts`. */

test.describe("as a guest", () => {
  test("reading needs no account; the page to sign in is accessible", async ({ page }) => {
    await page.goto(`${READ}/guide/setup`);
    await expect(page.locator("#comments")).toContainText("Sign in to read and write comments");
    await page.getByRole("link", { name: "Sign in" }).first().click();
    await expect(page).toHaveURL(/\/sign-in/);
    await accessible(page);
  });

  test("a wrong password is refused", async ({ page }) => {
    await page.goto("/sign-in");
    const form = page.getByRole("form", { name: "Sign in" });
    await form.getByLabel("Username").fill(ACCOUNTS.admin.username);
    await form.getByLabel("Password").fill("not-the-password");
    await form.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(form.getByRole("alert")).toHaveText("Username or password is wrong.");
  });

  test("the pages of accounts send a guest to sign in", async ({ page }) => {
    for (const address of ["/users", "/account", "/status"]) {
      await page.goto(address);
      await expect(page).toHaveURL(
        new RegExp(`/sign-in\\?next=${encodeURIComponent(address)}`),
      );
    }
  });

  test("signing in returns to where the reader came from", async ({ page }) => {
    await signIn(
      page,
      ACCOUNTS.user.username,
      `/sign-in?next=${encodeURIComponent(`${READ}/guide/care`)}`,
    );
    await expect(page).toHaveURL(new RegExp(`${READ}/guide/care$`));
  });
});

test.describe("as a user", () => {
  test.use({ storageState: AS_USER });

  test("comments on a page; text stays text", async ({ page }) => {
    await page.goto(`${READ}/guide/care`);
    const write = page.getByRole("form", { name: "Your comment" });
    await write.getByRole("textbox").fill("The shade is <b>loose</b>.\nSecond line.");
    await write.getByRole("button").click();
    const comment = page.locator(".okf-comment").filter({ hasText: "loose" });
    await expect(comment.locator(".okf-comment__body")).toHaveText(
      "The shade is <b>loose</b>.\nSecond line.",
    );
    await accessible(page);
  });

  test("has an own account but no user management", async ({ page }) => {
    await page.goto("/account");
    await expect(page.locator("h1")).toHaveText("Account");
    await expect(page.locator("main")).toContainText(ACCOUNTS.user.name);
    await accessible(page);
    for (const address of ["/users", "/status"]) {
      await page.goto(address);
      await expect(page).toHaveURL(/\/$/);
    }
  });
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("removes the comment of another", async ({ page, browser }) => {
    const other = await browser.newContext({ storageState: AS_USER });
    const reader = await other.newPage();
    await reader.goto(`${READ}/guide/setup`);
    const write = reader.getByRole("form", { name: "Your comment" });
    await write.getByRole("textbox").fill("Remove me, admin.");
    await write.getByRole("button").click();
    await expect(reader.locator(".okf-comment").filter({ hasText: "Remove me" })).toBeVisible();
    await other.close();

    await page.goto(`${READ}/guide/setup`);
    const seen = page.locator(".okf-comment").filter({ hasText: "Remove me" });
    await seen.getByRole("button", { name: "Remove" }).click();
    await expect(page.locator(".okf-comment").filter({ hasText: "Remove me" })).toHaveCount(0);
  });

  test("sees the status of the instance and reads the sources now", async ({ page }) => {
    await page.goto("/");
    await page.locator(".okf-account-menu__summary").click();
    await page.getByRole("link", { name: "Status" }).click();
    await expect(page).toHaveURL(/\/status$/);
    await expect(page.locator("h1")).toHaveText("Status");
    for (const heading of ["Reading", "Sources", "Findings", "Configuration", "Version"]) {
      await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
    }
    await expect(page.locator("body")).not.toContainText("only-for-the-browser-tests");
    await accessible(page);
    await page.getByRole("button", { name: "Read now" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Read;" })).toHaveText(
      "Read; the index was built anew.",
    );
  });

  test("the last admin can be neither banned nor demoted", async ({ page }) => {
    await page.goto("/users");
    const self = page.locator(`[data-user="${ACCOUNTS.admin.username}"]`);
    await self.getByRole("combobox").selectOption("user");
    await self.getByRole("button", { name: /^Set role/ }).click();
    await expect(self.getByRole("alert")).toHaveText(
      "The last admin account cannot be deleted, banned or demoted.",
    );
  });
});

test.describe("an agent over MCP", () => {
  test("its key reads with the current protocol and with the client of SDK 1", async ({
    baseURL,
  }) => {
    const endpoint = new URL("/mcp", baseURL);
    const key = agentKey();
    const client = new Client(
      { name: "e2e", version: "1" },
      { versionNegotiation: { mode: { pin: "2026-07-28" } } },
    );
    await client.connect(
      new StreamableHTTPClientTransport(endpoint, { authProvider: { token: async () => key } }),
    );
    const found = await client.callTool({ name: "search", arguments: { query: "shade" } });
    expect(JSON.stringify(found.structuredContent)).toContain("guide/setup");
    await client.close();

    const old = new LegacyClient({ name: "old", version: "1" });
    await old.connect(
      new LegacyTransport(endpoint, {
        requestInit: { headers: { authorization: `Bearer ${key}` } },
      }),
    );
    const { tools } = await old.listTools();
    expect(tools.some((t) => t.name === "read_page")).toBe(true);
    await old.close();
  });

  test("without a key 401, a session is not enough, GET 405", async ({ baseURL, browser }) => {
    const endpoint = new URL("/mcp", baseURL);
    const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} });
    const headers = { "content-type": "application/json", accept: "application/json" };
    expect((await fetch(endpoint, { method: "POST", headers, body })).status).toBe(401);
    expect((await fetch(endpoint)).status).toBe(405);
    // The browser of the signed-in agent sends its cookie, not a key.
    const context = await browser.newContext({ storageState: AS_AGENT });
    const response = await context.request.post(endpoint.href, { headers, data: body });
    expect(response.status()).toBe(401);
    await context.close();
  });
});

test.describe("/sync", () => {
  test("takes the instance token and refuses everything else", async ({ request }) => {
    const token = "only-for-the-browser-tests-sync";
    expect((await request.post("/sync")).status()).toBe(401);
    expect(
      (await request.post("/sync", { headers: { authorization: "Bearer wrong" } })).status(),
    ).toBe(401);
    expect((await request.post(`/sync?token=${token}`)).status()).toBe(400);
    const answer = await request.post("/sync", {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(answer.status()).toBe(200);
    expect(await answer.json()).toMatchObject({ built: true });
  });
});
