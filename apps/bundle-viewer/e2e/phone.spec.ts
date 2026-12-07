import { expect, test } from "@playwright/test";

test.describe("on a phone", () => {
  test("the contents open as a drawer from the reading bar", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/care");
    await page.getByRole("button", { name: "Contents", exact: true }).click();
    const toc = page.getByRole("dialog", { name: "Contents" });
    await expect(toc).toBeVisible();
    await toc.getByRole("link", { name: "Set up the lamp" }).click();
    await expect(toc).toBeHidden();
    await expect(page).toHaveURL(/\/read\/guide\/setup$/);
    // Nothing is wider than the screen.
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
  });
});

test.describe("the start page on a phone", () => {
  test("puts the tiles under each other", async ({ page }) => {
    await page.goto("/");
    const boxes = await page
      .locator("[data-folder]")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    expect(boxes[1]).toBeGreaterThan(boxes[0]);
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
  });
});

test.describe("the menu on a phone", () => {
  test("stands behind a button and closes after choosing", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Tags" })).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.locator("#menu-narrow");
    await expect(menu.getByRole("link", { name: "About this viewer" })).toBeVisible();
    await menu.getByRole("link", { name: "Tags" }).click();
    await expect(page).toHaveURL(/\/tags$/);
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });
});
