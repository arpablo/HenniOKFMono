import { type Page, expect, test } from "@playwright/test";
import { AS_ADMIN, GUEST } from "./accounts";
import { type GitHost, startGitHost } from "./git-host";

/**
 * A Git source from its creation to its removal: the viewer fetches a
 * repository over HTTP with a token, shows its bundle, follows a new commit
 * and keeps the last state while the host refuses it. It changes the
 * sources for everyone, so it runs in the project of `sources.spec.ts`.
 */

const TOKEN = "only-for-the-browser-tests-git";
const VARIABLE = "OKF_SOURCE_LANTERNS";
const PAGE = "/bundles/lantern-manual/read/lighting";

const lighting = (text: string) =>
  `---\ntype: Routine\ntitle: Light the lantern\ndescription: How to light it.\n---\n\n${text}\n`;

let host: GitHost;

test.beforeAll(async () => {
  host = await startGitHost(TOKEN);
});
test.afterAll(async () => {
  await host.close();
});

test.use({ storageState: AS_ADMIN });

/** The row of the source on the status page. */
const state = (page: Page, row: string) =>
  page
    .locator('.okf-source-state[data-kind="git"]')
    .filter({ hasText: "lanterns" })
    .locator(`[data-row="${row}"] dd`);

async function readNow(page: Page) {
  await page.goto("/status");
  await page.getByRole("button", { name: "Read now" }).click();
  await expect(page.getByText("Read; the index was built anew.")).toBeVisible();
  await page.reload();
}

test("fetches a repository with a token, follows it and keeps the last state", async ({
  page,
  browser,
}) => {
  const first = host.commit(
    {
      "README.md": "Not a part of the bundle.\n",
      "books/lantern-manual/index.md":
        "# Lantern Manual\n\n- [Light the lantern](lighting.md) - How to light it.\n",
      "books/lantern-manual/lighting.md": lighting("Turn the wick up."),
    },
    "The first state",
  );

  await page.goto("/settings/sources");
  await page.getByRole("button", { name: "New Git source" }).click();
  const create = page.getByRole("form", { name: "New Git source" });
  await create.getByLabel("Identifier").fill("lanterns");
  await create.getByLabel("Address of the repository").fill(host.url);
  await create.getByLabel("Path in the repository").fill("books");
  await create.locator('select[name="layout"]').selectOption("collection");
  await create.getByLabel("Token variable").fill(VARIABLE);
  await create.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("Saved.", { exact: true })).toBeVisible();
  const card = page.locator('[data-source="lanterns"]');
  await expect(card).toContainText(`${VARIABLE}: set`);

  await readNow(page);
  await expect(state(page, "version")).toHaveText(first.slice(0, 12));
  await expect(state(page, "error")).toHaveText("none");
  await expect(page.locator("body")).not.toContainText(TOKEN);
  expect(host.requests.allowed).toBeGreaterThan(0);

  // A guest reads the bundle that came from the repository.
  const guest = await browser.newContext({ storageState: GUEST });
  const reader = await guest.newPage();
  await reader.goto(PAGE);
  await expect(reader.locator("h1").first()).toHaveText("Light the lantern");
  await expect(reader.locator("#content")).toContainText("Turn the wick up.");

  // A new commit arrives with the next reading, on the page and in the search.
  const second = host.commit(
    { "books/lantern-manual/lighting.md": lighting("Trim the wick, then turn it up.") },
    "The second state",
  );
  await readNow(page);
  await expect(state(page, "version")).toHaveText(second.slice(0, 12));
  await reader.goto(PAGE);
  await expect(reader.locator("#content")).toContainText("Trim the wick");
  await reader.goto("/search?q=trim");
  await expect(reader.locator("#content")).toContainText("Light the lantern");

  // The host refuses the token: the reason shows, and the last state stays.
  host.refuse(true);
  await readNow(page);
  await expect(state(page, "error")).toContainText("(401)");
  await expect(state(page, "version")).toHaveText(second.slice(0, 12));
  await reader.goto(PAGE);
  await expect(reader.locator("#content")).toContainText("Trim the wick");
  host.refuse(false);

  await page.goto("/settings/sources");
  await card.locator("summary").click();
  page.once("dialog", (dialog) => dialog.accept());
  await card.getByRole("button", { name: "Delete lanterns" }).click();
  await expect(card).toHaveCount(0);
  await readNow(page);
  expect((await reader.request.get(PAGE)).status()).toBe(404);
  await guest.close();
});
