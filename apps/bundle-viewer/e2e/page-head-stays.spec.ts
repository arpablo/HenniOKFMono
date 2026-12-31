import { type Page, expect, test } from "@playwright/test";
import { READ, accessible } from "./accounts";

/**
 * The head of a page stays below the header while the text scrolls, and folds
 * to a line with the title. Where it would leave the text too little room it
 * becomes that line by itself.
 */

const setup = `${READ}/guide/setup`;
const reader = "/bundles/garden-guide/reader/first-spring";

const head = (page: Page) => page.locator(".okf-page-head");
const fold = (page: Page) =>
  page.getByRole("button", { name: "Collapse the head of the page" });
const unfold = (page: Page) =>
  page.getByRole("button", { name: "Expand the head of the page" });

/** Opens a page with room to scroll, whatever the length of its text. */
async function open(page: Page, address: string) {
  await page.goto(address);
  await page.addStyleTag({ content: ".okf-page-head ~ :last-child { min-height: 3000px }" });
  await expect(head(page)).toHaveAttribute("data-view", /./);
}

const scrollTo = (page: Page, y: number) => page.evaluate((to) => window.scrollTo(0, to), y);

/** The distance of the head to the lower edge of the header. */
const below = (page: Page) =>
  page.evaluate(
    () =>
      document.querySelector(".okf-page-head")!.getBoundingClientRect().top -
      document.querySelector("header")!.getBoundingClientRect().bottom,
  );

for (const [name, address] of [
  ["a page", setup],
  ["the reader of a map", reader],
] as const) {
  test(`the head of ${name} stays, folds to its title, and the browser remembers it`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page, address);
    await scrollTo(page, 900);
    await expect.poll(() => below(page)).toBeCloseTo(0, 0);
    await expect(head(page)).toHaveAttribute("data-view", "full");
    await expect(head(page).locator(".accent-rule")).toBeInViewport();
    await accessible(page);

    await fold(page).click();
    await expect(head(page)).toHaveAttribute("data-view", "line");
    await expect(head(page).getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(head(page).locator(".accent-rule")).toBeHidden();
    expect((await head(page).boundingBox())!.height).toBe(48);

    await page.reload();
    await expect(unfold(page)).toBeVisible();
    await unfold(page).click();
    await expect(head(page)).toHaveAttribute("data-view", "full");
    await page.reload();
    await expect(fold(page)).toBeVisible();
  });
}

test("in a low window the head becomes a line and the text does not jump", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 });
  await open(page, setup);
  await expect(head(page)).toHaveAttribute("data-view", "full");
  const text = () =>
    page.evaluate(
      () => document.querySelector(".okf-body")!.getBoundingClientRect().top + window.scrollY,
    );
  const before = await text();
  await scrollTo(page, 700);
  await expect(head(page)).toHaveAttribute("data-view", "line");
  await expect.poll(() => below(page)).toBeCloseTo(0, 0);
  expect(await text()).toBeCloseTo(before, 0);

  // Unfolded it lies over the text, for this once.
  await unfold(page).click();
  await expect(head(page)).toHaveAttribute("data-view", "open");
  expect(await text()).toBeCloseTo(before, 0);
  await fold(page).click();
  await expect(head(page)).toHaveAttribute("data-view", "line");
  await scrollTo(page, 0);
  await expect(head(page)).toHaveAttribute("data-view", "full");
});

test("a jump and a page turned by the keyboard stop below the head", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, setup);
  const id = await page.locator(".okf-content :is(h2, h3)[id]").first().getAttribute("id");
  await page.evaluate((to) => {
    window.location.hash = to;
  }, id!);
  const gap = () =>
    page.evaluate(
      (to) =>
        document.getElementById(to)!.getBoundingClientRect().top -
        document.querySelector(".okf-page-head")!.getBoundingClientRect().bottom,
      id!,
    );
  await expect.poll(gap).toBeGreaterThanOrEqual(0);
  expect(await gap()).toBeLessThan(60);

  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  // The head takes the key only once it has noticed that it stays, a frame after the jump.
  await expect(head(page)).toHaveAttribute("data-stuck", /.*/);
  const from = await page.evaluate(() => window.scrollY);
  const seen = await page.evaluate(
    () =>
      window.innerHeight -
      document.querySelector(".okf-page-head")!.getBoundingClientRect().bottom,
  );
  await page.keyboard.press("PageDown");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(from);
  const moved = (await page.evaluate(() => window.scrollY)) - from;
  expect(moved).toBeLessThanOrEqual(seen);
});
