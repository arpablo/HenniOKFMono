import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, accessible } from "./accounts";

/**
 * The extensions in the settings. An extension that is off changes what
 * every request sees, so these tests run in a project of their own after
 * all others, one after another, and leave every extension on.
 */

test.describe.configure({ mode: "serial" });

const EXTENSIONS = "/settings/extensions";

test("a guest and a user do not reach the extensions", async ({ page, browser }) => {
  await page.goto(EXTENSIONS);
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  const user = await browser.newContext({ storageState: AS_USER });
  const other = await user.newPage();
  await other.goto(EXTENSIONS);
  await expect(other).toHaveURL(/\/$/);
  await user.close();
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("switches the skills off and on again", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("link", { name: /^Extensions/ }).click();
    await expect(page).toHaveURL(new RegExp(`${EXTENSIONS}$`));
    await expect(page.locator("h1")).toHaveText("Extensions");
    await expect(page.locator("[data-extension]")).toHaveCount(3);
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(3);
    await accessible(page);
    expect((await page.request.get("/plugins")).status()).toBe(200);
    expect(await (await page.request.get("/llms.txt")).text()).toContain("/plugins/install.md");

    await page.getByRole("button", { name: "Switch off Skills and plugins" }).click();
    const skills = page.locator('[data-extension="skills"]');
    await expect(skills).toHaveAttribute("data-on", "0");
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(2);
    expect((await page.request.get("/plugins")).status()).toBe(404);
    expect((await page.request.get("/plugins/install.md")).status()).toBe(404);
    expect(await (await page.request.get("/llms.txt")).text()).not.toContain("plugins");
    await page.goto("/");
    await expect(page.locator('a[href="/plugins"]')).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("button", { name: "Switch on Skills and plugins" }).click();
    await expect(skills).toHaveAttribute("data-on", "1");
    expect((await page.request.get("/plugins")).status()).toBe(200);
  });

  test("switches the maps off and on again", async ({ page }) => {
    await page.goto(EXTENSIONS);
    await page.getByRole("button", { name: "Switch off Maps" }).click();
    await expect(page.locator('[data-extension="maps"]')).toHaveAttribute("data-on", "0");
    await page.getByRole("button", { name: "Switch on Maps" }).click();
    await expect(page.locator('[data-extension="maps"]')).toHaveAttribute("data-on", "1");
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(3);
  });
});
