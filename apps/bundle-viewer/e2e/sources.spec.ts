import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, accessible } from "./accounts";

/**
 * The sources in the settings and `POST /sync`. A new Git source is read
 * by every request that follows, so these tests run in a project of their
 * own after all others, one after another, and leave the sources as they
 * found them.
 */

test.describe.configure({ mode: "serial" });

const SOURCES = "/settings/sources";
const SYNC_TOKEN = "only-for-the-browser-tests-sync";

test("a guest and a user do not reach the sources", async ({ page, browser }) => {
  await page.goto(SOURCES);
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  const user = await browser.newContext({ storageState: AS_USER });
  const other = await user.newPage();
  await other.goto(SOURCES);
  await expect(other).toHaveURL(/\/$/);
  await user.close();
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("creates, refuses and deletes a Git source", async ({ page }) => {
    await page.goto("/");
    await page.locator(".okf-account-menu__summary").click();
    await page.getByRole("link", { name: "Sources", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${SOURCES}$`));
    await expect(page.locator("h1")).toHaveText("Sources");
    await expect(page.locator("[data-source]")).toHaveCount(2);
    await expect(page.locator('[data-source="handbooks"]')).toContainText(
      "Set on the server; it cannot be changed here.",
    );
    await accessible(page);

    const create = page.getByRole("form", { name: "New Git source" });
    await create.getByLabel("Identifier").fill("docs");
    await create.getByLabel("Address of the repository").fill("http://localhost:9/none.git");
    await create.getByLabel("Token variable").fill("OKF_AUTH_SECRET");
    await create.getByRole("button", { name: "Create" }).click();
    await expect(create.getByRole("alert")).toContainText("That did not work.");
    await expect(create.getByRole("alert")).toContainText(
      "tokenVariable: starts with OKF_SOURCE_",
    );
    await expect(create.getByLabel("Identifier")).toHaveValue("docs");

    await create.getByLabel("Token variable").fill("OKF_SOURCE_DOCS");
    await create.getByRole("button", { name: "Create" }).click();
    await expect(create.getByRole("status")).toHaveText(
      "Saved. It takes effect with the next reading of the sources.",
    );
    const card = page.locator('[data-source="docs"]');
    await expect(card).toContainText("OKF_SOURCE_DOCS: not set");
    await expect(card.getByLabel("Path in the repository")).toHaveValue("");
    await accessible(page);

    page.once("dialog", (dialog) => dialog.accept());
    await card.getByRole("button", { name: "Delete docs" }).click();
    await expect(page.locator('[data-source="docs"]')).toHaveCount(0);
    await expect(page.locator("[data-source]")).toHaveCount(2);
  });

  test("reads the sources anew at /sync from the own address", async ({ page }) => {
    await page.goto("/");
    const answer = await page.request.post("/sync", {
      headers: { origin: new URL(page.url()).origin },
    });
    expect(answer.status()).toBe(200);
    expect(await answer.json()).toMatchObject({ built: true });
  });
});

test("/sync takes the instance token and refuses everything else", async ({ request }) => {
  expect((await request.post("/sync")).status()).toBe(401);
  expect(
    (await request.post("/sync", { headers: { authorization: "Bearer wrong" } })).status(),
  ).toBe(401);
  expect((await request.post(`/sync?token=${SYNC_TOKEN}`)).status()).toBe(400);
  const answer = await request.post("/sync", {
    headers: { authorization: `Bearer ${SYNC_TOKEN}` },
  });
  expect(answer.status()).toBe(200);
  expect(await answer.json()).toMatchObject({ built: true });
});
