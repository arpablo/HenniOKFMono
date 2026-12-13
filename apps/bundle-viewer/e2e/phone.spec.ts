import { expect, test } from "@playwright/test";

test.describe("on a phone", () => {
  test("the reading bar keeps the source visible and returns focus", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/bundles/lamp-manual/read/guide/care");
    const trigger = page.getByRole("button", { name: "Contents", exact: true });
    const title = page.locator('a[title="Lamp Manual"]:visible').first();
    for (const suffix of ["S1", "S2"]) {
      await title.evaluate((el, text) => {
        el.textContent = text;
      }, "A long product name shared by both manuals " + suffix);
      expect(
        await title.evaluate(
          (el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight,
        ),
      ).toBe(true);
    }
    expect((await trigger.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await trigger.click();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });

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

  test("the panel of the page comes from the right and keeps the place", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    const before = await page.evaluate(() => window.scrollY);
    await page.getByRole("button", { name: "Page details" }).click();
    const panel = page.getByRole("dialog", { name: "Page details" });
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    const width = page.viewportSize()!.width;
    expect(box!.x + box!.width).toBeGreaterThanOrEqual(width - 1);
    expect(box!.width).toBeGreaterThan(width * 0.8);
    await expect(panel.getByRole("button", { name: "Pin" })).toHaveCount(0);
    await panel.getByRole("button", { name: "Close" }).click();
    await expect(panel).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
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
    await expect(menu.getByRole("link", { name: "Introduction" })).toBeVisible();
    await menu.getByRole("link", { name: "Tags" }).click();
    await expect(page).toHaveURL(/\/tags$/);
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });
});
