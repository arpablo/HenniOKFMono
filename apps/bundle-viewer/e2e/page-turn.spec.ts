import { type Page, expect, test } from "@playwright/test";

/** The leaf that turns with previous and next, and the concept that unfolds in the reader. */

/** Notes the animations of every view transition by the names of their leaves. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { turned: seen });
    const start = document.startViewTransition?.bind(document);
    if (!start) return;
    document.startViewTransition = (update) => {
      const transition = start(update);
      // The paper starts to move right after this, so look a frame later.
      void transition.ready.then(
        () =>
          requestAnimationFrame(() => {
            for (const a of document.getAnimations()) {
              const on = (a.effect as KeyframeEffect).pseudoElement ?? "";
              if (/(old|new)\(okf-leaf/.test(on)) seen.push(on);
            }
          }),
        () => {},
      );
      return transition;
    };
  });
const turned = (page: Page) =>
  page.evaluate(() => (window as unknown as { turned: string[] }).turned);

const PAGE = "/bundles/okf-acme-retail/read/metrics/gross-margin";

test("previous and next turn a leaf, another link does not", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Looks at the pictures as Chromium names them.");
  await watch(page);
  await page.goto(PAGE);
  await page.locator('.okf-neighbour[rel="next"]').click();
  await expect(page).not.toHaveURL(new RegExp(`${PAGE}$`));
  await expect.poll(() => turned(page)).toEqual(["::view-transition-old(okf-leaf-old)"]);
  await page.locator('.okf-neighbour[rel="prev"]').click();
  await expect(page).toHaveURL(new RegExp(`${PAGE}$`));
  await expect
    .poll(() => turned(page))
    .toEqual(["::view-transition-old(okf-leaf-old)", "::view-transition-new(okf-leaf-new)"]);
  await page
    .getByRole("navigation", { name: "Contents" })
    .getByRole("link", { name: "Revenue" })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Revenue" })).toBeVisible();
  expect(await turned(page)).toHaveLength(2);
});

test("with less motion the page changes at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await watch(page);
  await page.goto(PAGE);
  await page.locator('.okf-neighbour[rel="next"]').click();
  await expect(page).not.toHaveURL(new RegExp(`${PAGE}$`));
  await expect(page.locator(".okf-page")).toHaveCount(1);
  expect(await turned(page)).toEqual([]);
});

test("a concept of the reader unfolds and folds again", async ({ page }) => {
  // Slow enough to look at it halfway.
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, timing) {
      const slow = typeof timing === "object" ? { ...timing, duration: 2000 } : timing;
      return animate.call(this, frames, slow);
    };
  });
  await page.goto("/bundles/garden-guide/reader/first-spring");
  const prune = page.getByRole("button", { name: "Prune the roses" });
  const text = page.locator("#entry-pruning--text");
  const moving = () => text.evaluate((el) => el.getAnimations({ subtree: true }).length);
  await prune.click();
  // The text has to arrive first; until then the same place says that it loads.
  await expect.poll(moving).toBe(2);
  await expect.poll(moving).toBe(0);
  await expect(page.getByText("Cut each shoot above a bud")).toBeVisible();
  await prune.click();
  await expect(text).toHaveAttribute("inert", "");
  // Opened again halfway, it stays.
  await prune.click();
  await expect(text).not.toHaveAttribute("inert");
  await expect.poll(moving).toBe(0);
  await expect(page.getByText("Cut each shoot above a bud")).toBeVisible();
  await prune.click();
  await expect(text).toHaveCount(0);
});
