import { expect, test } from "@playwright/test";

import { AS_ADMIN } from "./accounts";

test.describe("admin settings on a phone", () => {
  test.use({ storageState: AS_ADMIN, locale: "de-DE" });
  test("long source paths and layout controls fit narrow screens", async ({ page }) => {
    for (const path of ["/settings/sources", "/settings/styles/customize"]) {
      await page.goto(path);
      if (path.endsWith("sources"))
        await page
          .locator("#content code")
          .first()
          .evaluate((el) => {
            el.textContent = "a".repeat(150);
          });
      for (const width of [320, 390, 768]) {
        await page.setViewportSize({ width, height: 844 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    }
  });
  test("each settings entry shows a small photo at its left on a narrow screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 756, height: 1000 });
    await page.goto("/settings");
    const entry = page.locator("[data-settings-tile]").first();
    const photo = entry.locator("img:visible");
    await expect(photo).toBeVisible();
    const [box, whole] = [await photo.boundingBox(), await entry.boundingBox()];
    expect(box!.width).toBeLessThanOrEqual(100);
    expect(box!.x - whole!.x).toBeLessThan(4);
    expect(
      await entry
        .locator("h3")
        .boundingBox()
        .then((b) => b!.x),
    ).toBeGreaterThan(box!.x + box!.width);
    await page.setViewportSize({ width: 1024, height: 1000 });
    expect(await photo.boundingBox().then((b) => b!.width)).toBeGreaterThan(200);
  });
});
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
      // The link is inline and has no size of its own to overflow: its block has.
      expect(
        await title.evaluate((el) => {
          const block = el.closest("nav")!;
          return (
            block.scrollWidth <= block.clientWidth && block.scrollHeight <= block.clientHeight
          );
        }),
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
    // Without its movement the bar stands in its place at once. A click on a
    // button that is still moving, or away, scrolls the page to its top.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    // As a reader does it: scrolling down takes the reading bar away, scrolling
    // up brings it back with its button. The bar follows the scrolling only
    // once the page is hydrated, so the way down is repeated until it left.
    const root = page.locator("html");
    await expect(async () => {
      await page.evaluate(async () => {
        // Each step in a frame of its own: two in one frame are one scroll event.
        for (const y of [0, 400]) {
          window.scrollTo(0, y);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
      });
      await expect(root).toHaveAttribute("data-okf-bars-away", { timeout: 500 });
    }).toPass();
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(root).not.toHaveAttribute("data-okf-bars-away");
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBe(300);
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
