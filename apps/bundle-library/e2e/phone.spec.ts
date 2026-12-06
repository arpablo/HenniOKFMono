import { expect, test } from "@playwright/test";

test.describe("on a phone", () => {
  test("the contents are folded above the page", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/care");
    const toc = page.locator("details").filter({ hasText: "Contents" }).first();
    await expect(toc).toBeVisible();
    await toc.locator("summary").click();
    await toc.getByRole("link", { name: "Set up the lamp" }).click();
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
