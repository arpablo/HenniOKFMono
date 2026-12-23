import { type Page, expect, test } from "@playwright/test";
import { AS_ADMIN, READ } from "./accounts";

/**
 * The head of a reading page: the title, one row with the type and the tags,
 * the description and one row with every action of the page. Below 1024
 * pixels the reading bar names the bundle and the chapter in place of the
 * breadcrumb, and the position of the page stands once.
 */

const setup = `${READ}/guide/setup`;

/** Whether the controls of the row of actions stand in one line: their centres differ little. */
async function oneRow(page: Page): Promise<boolean> {
  const centres = await page
    .locator(".okf-page-head__actions")
    .locator("button:visible")
    .evaluateAll((all) =>
      all.map((b) => {
        const box = b.getBoundingClientRect();
        return box.top + box.height / 2;
      }),
    );
  return centres.length > 1 && Math.max(...centres) - Math.min(...centres) < 12;
}

test.describe("the head of a reading page for an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("every action stands in one row, on a desktop and on a phone", async ({ page }) => {
    await page.goto(setup);
    const row = page.locator(".okf-page-head__actions");
    // The type and the tags stand under the title, before the description and the row.
    const chips = page.getByRole("list", { name: "Type and keywords" });
    await expect(chips.getByRole("listitem").first()).toHaveText("Task");
    await expect(chips.getByRole("link", { name: "Pages with the tag lamp" })).toBeVisible();
    // Other tests comment on this page at the same time: the name may end with their number.
    for (const name of [/^Comment on the whole concept( \(\d+\))?$/, /^Page details$/])
      await expect(row.getByRole("button", { name })).toBeVisible();
    expect(await oneRow(page)).toBe(true);
    // No second row of tools stands between the title and the tags.
    await expect(page.locator("article.okf-page .okf-button")).toHaveCount(0);
    // The bundle is featured on its start page, not on each of its pages.
    await expect(row.getByRole("button", { name: "Feature on home page" })).toHaveCount(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(row.getByRole("button", { name: "Bookmark" })).toHaveCount(0);
    await expect(
      row.getByRole("button", { name: "Comment on the whole concept" }),
    ).toBeVisible();
    expect(await oneRow(page)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});

test("below 1024 pixels the bar names bundle and chapter, and the position stands once", async ({
  page,
}) => {
  await page.goto(setup);
  // On a desktop the breadcrumb of the page shows the way, and the position stands at the end.
  const place = page.getByRole("navigation", { name: "Location in the bundle" });
  await expect(place).toHaveCount(1);
  await expect(place).toHaveClass(/okf-breadcrumbs/);
  await expect(page.locator(".okf-neighbours__position")).toBeVisible();

  await page.setViewportSize({ width: 890, height: 1120 });
  await expect(place).toHaveCount(1);
  await expect(place).not.toHaveClass(/okf-breadcrumbs/);
  await expect(place).toContainText("Guide");
  await expect(place.getByRole("link").first()).toHaveAttribute("href", "/bundles/lamp-manual");
  await expect(page.locator(".okf-neighbours__position")).toBeHidden();
  await expect(page.getByText(/^Page \d+ of \d+$/).filter({ visible: true })).toHaveCount(1);

  // On a phone the bar has no room for the position, so it stands at the end of the page.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(place).toContainText("Guide");
  await expect(page.locator(".okf-neighbours__position")).toBeVisible();
  await expect(page.getByText(/^Page \d+ of \d+$/).filter({ visible: true })).toHaveCount(1);
});

test("a guest sees the row without the tools of an account", async ({ page }) => {
  await page.goto(setup);
  const row = page.locator(".okf-page-head__actions");
  await expect(row.getByRole("button", { name: "Reading mode" })).toHaveCount(0);
  await expect(row.getByRole("button", { name: "Page details" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Bookmark" })).toHaveCount(0);
  await expect(row.getByRole("button", { name: "Feature on home page" })).toHaveCount(0);
  expect(await oneRow(page)).toBe(true);
});
