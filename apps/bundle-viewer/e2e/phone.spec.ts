import { expect, test } from "@playwright/test";

test.describe("on a phone", () => {
  test("the contents are folded above the page", async ({ page }) => {
    await page.goto("/read/guide/care");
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
