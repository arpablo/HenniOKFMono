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
    await expect(page.locator("[data-extension]")).toHaveCount(4);
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(4);
    await accessible(page);
    expect((await page.request.get("/plugins")).status()).toBe(200);
    expect(await (await page.request.get("/llms.txt")).text()).toContain("/plugins/install.md");

    await page.getByRole("button", { name: "Switch off Skills and plugins" }).click();
    const skills = page.locator('[data-extension="skills"]');
    await expect(skills).toHaveAttribute("data-on", "0");
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(3);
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

  test("shows hazards as boxes and plain pages while the extension is off", async ({
    page,
  }) => {
    const PRUNING = "/bundles/garden-guide/read/pruning";
    const HAZARD = "/bundles/garden-guide/read/hazards/sharp-blades";
    // The hazard the page links stands before its text, the block of the text in it.
    await page.goto(PRUNING);
    const boxes = page.locator("[data-okf-hazard]");
    await expect(boxes).toHaveCount(2);
    const first = page.locator("[data-page-hazards] [data-okf-hazard]");
    await expect(first).toHaveAttribute("data-okf-hazard", "caution");
    await expect(first.locator(".okf-hazard__signal")).toHaveText("CAUTION");
    await expect(first).toContainText("Wear gloves.");
    await expect(page.locator('[data-comment-body] [data-okf-hazard="notice"]')).toContainText(
      "Frost after pruning",
    );
    await accessible(page);
    await first.getByRole("link", { name: "Cuts from sharp blades" }).click();
    await expect(page).toHaveURL(new RegExp(`${HAZARD}$`));
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(1);
    await expect(page.locator("[data-hazard-of]").getByRole("link")).toHaveText([
      "Prune the roses",
    ]);
    await accessible(page);
    // The hazards of the bundle, from its bar.
    await page.getByRole("link", { name: "Hazards of the bundle" }).click();
    await expect(page).toHaveURL(/\/bundles\/garden-guide\/hazards$/);
    await expect(page.locator("[data-hazard]")).toHaveCount(1);
    await expect(page.locator('[data-hazard="caution"]')).toContainText("Prune the roses");
    await accessible(page);

    await page.goto(EXTENSIONS);
    await page.getByRole("button", { name: "Switch off Hazards" }).click();
    await expect(page.locator('[data-extension="hazards"]')).toHaveAttribute("data-on", "0");
    await page.goto(PRUNING);
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(0);
    await expect(page.locator("[data-comment-body] pre")).toContainText("level: notice");
    expect((await page.request.get("/bundles/garden-guide/hazards")).status()).toBe(404);
    expect((await page.goto(HAZARD))?.status()).toBe(200);
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("button", { name: "Switch on Hazards" }).click();
    await expect(page.locator('[data-extension="hazards"]')).toHaveAttribute("data-on", "1");
    await page.goto(PRUNING);
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(2);
  });

  test("switches the maps off and on again", async ({ page }) => {
    await page.goto(EXTENSIONS);
    await page.getByRole("button", { name: "Switch off Maps" }).click();
    await expect(page.locator('[data-extension="maps"]')).toHaveAttribute("data-on", "0");
    await page.getByRole("button", { name: "Switch on Maps" }).click();
    await expect(page.locator('[data-extension="maps"]')).toHaveAttribute("data-on", "1");
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(4);
  });
});
