import { type Page, expect, test } from "@playwright/test";
import { type ServiceHost, startServiceHost } from "../../../test-support/service-host";
import { AS_ADMIN, GUEST } from "./accounts";

/**
 * A web service from its creation to its removal: the viewer fetches its
 * bundles with a token, shows them to the admin only until they are
 * released, follows a change and keeps the last state while the service
 * refuses. It changes the sources for everyone, so it runs after
 * `sources.spec.ts`.
 */

const TOKEN = "only-for-the-browser-tests-service";
const VARIABLE = "OKF_SOURCE_NOTEBOOK";
const PAGE = "/bundles/tide-notes/read/tides";

const tides = (text: string) =>
  `---\ntype: Note\ntitle: Reading the tide table\ndescription: How to read it.\n---\n\n${text}\n`;

let host: ServiceHost;

test.beforeAll(async () => {
  host = await startServiceHost(TOKEN);
  host.bundles["tide-notes"] = {
    files: {
      "index.md": "# Tide Notes\n\n- [Reading the tide table](tides.md) - How to read it.\n",
      "tides.md": tides("Look for the date first."),
    },
  };
});
test.afterAll(() => host.close());

test.use({ storageState: AS_ADMIN });

const state = (page: Page, row: string) =>
  page.locator('.okf-source-state[data-kind="service"]').locator(`[data-row="${row}"] dd`);

async function readNow(page: Page) {
  await page.goto("/status");
  await page.getByRole("button", { name: "Read now" }).click();
  await expect(page.getByText("Read; the index was built anew.")).toBeVisible();
  await page.reload();
}

test("fetches from a web service, waits for the release and keeps the last state", async ({
  page,
  browser,
}) => {
  await page.goto("/settings/sources");
  await page.getByRole("button", { name: "New web service" }).click();
  const create = page.getByRole("form", { name: "New web service" });
  await create.getByLabel("Identifier").fill("notebook");
  await create.getByLabel("Address of the list of bundles").fill(host.url);
  await create.getByLabel("Token variable").fill(VARIABLE);
  await create.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("Saved.", { exact: true })).toBeVisible();
  const card = page.locator('[data-source="notebook"]');
  await expect(card).toContainText(`${VARIABLE}: set`);

  await readNow(page);
  await expect(state(page, "error")).toHaveText("none");
  await expect(state(page, "producer")).toHaveText("test-service/1.0");
  await expect(state(page, "bundles")).toContainText("tide-notes (");
  await expect(page.locator("body")).not.toContainText(TOKEN);
  await page.goto(PAGE);
  await expect(page.locator("#content")).toContainText("Look for the date first.");

  // A guest learns nothing of the bundle, not even its name on the page of the library.
  const guest = await browser.newContext({ storageState: GUEST });
  const reader = await guest.newPage();
  expect((await reader.goto(PAGE))?.status()).toBe(404);
  await reader.goto("/about");
  await expect(state(reader, "bundles")).toHaveText("none");
  await expect(reader.locator("body")).not.toContainText("tide-notes");

  await page.goto("/settings/visibility");
  await page
    .getByLabel("Who sees Tide Notes", { exact: true })
    .selectOption({ label: "Everyone" });
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("[data-visibility-saved]")).toBeVisible();
  await expect
    .poll(async () => (await reader.request.get(PAGE)).status(), { timeout: 10_000 })
    .toBe(200);

  // A change arrives with the next reading, and the release stays.
  host.bundles["tide-notes"].files["tides.md"] = tides("Look for the harbour first.");
  await readNow(page);
  await reader.goto(PAGE);
  await expect(reader.locator("#content")).toContainText("Look for the harbour first.");

  // The service refuses the token: the admin sees the reason, a reader only that it failed.
  host.refuse(true);
  await readNow(page);
  await expect(state(page, "error")).toContainText("(401)");
  await reader.goto("/about");
  await expect(state(reader, "error")).toHaveText("The service was not read completely.");
  await reader.goto(PAGE);
  await expect(reader.locator("#content")).toContainText("Look for the harbour first.");
  host.refuse(false);

  await page.goto("/settings/sources");
  await card.locator("summary").click();
  page.once("dialog", (dialog) => dialog.accept());
  await card.getByRole("button", { name: "Delete notebook" }).click();
  await expect(card).toHaveCount(0);
  await readNow(page);
  expect((await reader.request.get(PAGE)).status()).toBe(404);
  await guest.close();
});
