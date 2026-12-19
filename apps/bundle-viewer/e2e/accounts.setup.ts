import { type Browser, expect, test as setup } from "@playwright/test";
import {
  ACCOUNTS,
  AS_ADMIN,
  AS_AGENT,
  AS_READER,
  AS_USER,
  GUEST,
  PASSWORD,
  TOKEN,
  accessible,
  rememberKey,
  signIn,
} from "./accounts";

/**
 * Runs before all other browser tests: the first admin through the page to
 * sign in, first with a wrong, then with the right token; then two users and
 * an agent with an API key, created in the user management. The sessions are
 * remembered.
 */

async function rememberSession(browser: Browser, username: string, file: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signIn(page, username);
  await expect(page).toHaveURL(/\/$/);
  await context.storageState({ path: file });
  await context.close();
}

setup("first admin, accounts and key", async ({ page, browser }) => {
  // Without an account, the page to sign in shows the form for the first admin.
  await page.goto("/sign-in");
  await expect(page.locator("h1")).toHaveText("Create the first admin");
  await accessible(page);
  const form = page.getByRole("form", { name: "Create the first admin" });
  await form.getByLabel("Setup token").fill("wrong");
  await form.getByLabel("Name", { exact: true }).fill(ACCOUNTS.admin.name);
  await form.getByLabel("Username").fill(ACCOUNTS.admin.username);
  await form.locator(`input[name="password"]`).fill(PASSWORD);
  await form.getByLabel("Repeat the password").fill(PASSWORD);
  await form.getByRole("button", { name: "Create" }).click();
  // Next keeps an element with the role alert itself; meant is the message of the page.
  await expect(page.locator("main").getByRole("alert")).toHaveText("The token is wrong.");
  // Name and username stay after the error.
  await expect(form.getByLabel("Username")).toHaveValue(ACCOUNTS.admin.username);

  // The password must be entered twice alike.
  await form.getByLabel("Setup token").fill(TOKEN);
  await form.locator(`input[name="password"]`).fill(PASSWORD);
  await form.getByLabel("Repeat the password").fill(`${PASSWORD}-other`);
  await form.getByRole("button", { name: "Create" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("The two passwords differ.");

  await form.getByLabel("Setup token").fill(TOKEN);
  await form.locator(`input[name="password"]`).fill(PASSWORD);
  await form.getByLabel("Repeat the password").fill(PASSWORD);
  await form.getByRole("button", { name: "Create" }).click();
  await expect(page.locator("main").getByRole("status")).toContainText("Created.");

  // A second time it does not work: the page now shows the sign-in.
  await page.goto("/sign-in");
  await expect(page.locator("h1")).toHaveText("Sign in");
  await expect(page.getByLabel("Setup token")).toHaveCount(0);

  await signIn(page, ACCOUNTS.admin.username);
  await expect(page).toHaveURL(/\/$/);
  await page.context().storageState({ path: AS_ADMIN });

  // A new library is the admins' only: a guest sees none of its bundles yet.
  const guest = await browser.newContext({ storageState: GUEST });
  const look = await guest.newPage();
  expect((await look.request.get("/bundles/garden-guide")).status()).toBe(404);
  await guest.close();
  // The admin releases every bundle to everyone; the other tests read as guests too.
  await page.goto("/settings/visibility");
  const levels = page.locator('select[name^="level:"]');
  expect(await levels.count()).toBeGreaterThan(0);
  await expect(page.locator('[data-level]:not([data-level="admin"])')).toHaveCount(0);
  for (const level of await levels.all()) await level.selectOption("everyone");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await expect(page.locator('[data-level]:not([data-level="everyone"])')).toHaveCount(0);

  // The admin creates the further accounts.
  await page.goto("/users");
  await expect(page.locator("h1")).toHaveText("User management");
  for (const account of [ACCOUNTS.user, ACCOUNTS.reader, ACCOUNTS.agent]) {
    const create = page.getByRole("form", { name: "New account" });
    await create.getByLabel("Name", { exact: true }).fill(account.name);
    await create.getByLabel("Username").fill(account.username);
    await create.getByLabel("Initial password").fill(PASSWORD);
    await create.getByLabel("Repeat the password").fill(PASSWORD);
    await create.getByLabel("Role").selectOption(account.role);
    await create.getByRole("button", { name: "Create" }).click();
    await expect(create.getByRole("status")).toHaveText(`${account.name} is created.`);
    await expect(page.locator(`[data-user="${account.username}"]`)).toContainText(
      account.roleName,
    );
  }
  await accessible(page);

  // The agent gets an API key; it is shown only this one time.
  const agent = page.locator(`[data-user="${ACCOUNTS.agent.username}"]`);
  await agent.getByLabel("Label, such as “Claude Code”").fill("Browser tests");
  await agent.getByRole("button", { name: /^Create key/ }).click();
  const key = (await agent.locator("code.okf-token").innerText()).trim();
  expect(key).toMatch(/^okfa_/);
  rememberKey(key);
  await page.reload();
  await expect(agent).not.toContainText(key);
  await expect(agent).toContainText("Browser tests");

  await rememberSession(browser, ACCOUNTS.user.username, AS_USER);
  await rememberSession(browser, ACCOUNTS.reader.username, AS_READER);
  await rememberSession(browser, ACCOUNTS.agent.username, AS_AGENT);
});
