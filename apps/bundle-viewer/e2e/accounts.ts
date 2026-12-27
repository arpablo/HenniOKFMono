import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { type Locator, type Page, expect } from "@playwright/test";

/**
 * What the browser tests of accounts share. The setup (`accounts.setup.ts`)
 * creates the first admin, a user, a second user for the reading tools and
 * an agent with an API key before all other tests and remembers the
 * sessions and the key in `.data-e2e/state`.
 */

const PLACE = path.join(process.cwd(), ".data-e2e", "state");

/** The setup token of `playwright.config.ts`; only for the first admin. */
export const TOKEN = "only-for-the-browser-tests";
/** A password only for these tests. */
export const PASSWORD = "only-for-tests-0815";

export const ACCOUNTS = {
  admin: { name: "Ada Admin", username: "ada", role: "admin", roleName: "Admin" },
  user: { name: "Lena Reader", username: "lena", role: "user", roleName: "User" },
  // A second user, for `reading-tools.spec.ts`.
  reader: { name: "Rita Bookmark", username: "rita", role: "user", roleName: "User" },
  agent: { name: "Agent Seven", username: "agent7", role: "agent", roleName: "Agent" },
} as const;

/** The remembered sessions, for `test.use({ storageState })`. */
export const AS_ADMIN = path.join(PLACE, "admin.json");
export const AS_USER = path.join(PLACE, "user.json");
export const AS_READER = path.join(PLACE, "reader.json");
export const AS_AGENT = path.join(PLACE, "agent.json");
/** A guest who has been here before, without a session: for `browser.newContext()`. */
export const GUEST = "e2e/welcome-seen.json";
const KEY = path.join(PLACE, "key.txt");

/** Where the pages of the bundle of the tests are read. */
export const READ = "/bundles/lamp-manual/read";

export function rememberKey(key: string): void {
  fs.mkdirSync(PLACE, { recursive: true });
  fs.writeFileSync(KEY, key, { mode: 0o600 });
}

/** The API key of the agent. */
export function agentKey(): string {
  return fs.readFileSync(KEY, "utf8").trim();
}

/**
 * Waits until React has taken over an element that the server rendered.
 * Before that a click on the button of a form sends the form itself, which
 * loads the page anew. WebKit is slow enough for a test to come first.
 */
export async function hydrated(element: Locator) {
  await expect
    .poll(() =>
      element.evaluate((e) => Object.keys(e).some((key) => key.startsWith("__reactProps$"))),
    )
    .toBe(true);
}

export async function signIn(page: Page, username: string, from = "/sign-in") {
  await page.goto(from);
  const form = page.getByRole("form", { name: "Sign in" });
  await hydrated(form);
  await form.getByLabel("Username").fill(username);
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in", exact: true }).click();
}

export async function accessible(page: Page) {
  // Next.js streams the metadata after the body: the title may come later than the page.
  await expect(page).toHaveTitle(/\S/);
  // The contents fade in; without motion axe sees their final colours.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
}
