import { expect, test } from "@playwright/test";

/**
 * The page of the search: a hit leads with its title and names its source
 * in one line, the button "Filter" stands beside the filters that are set,
 * and a reader who comes back from a hit stands where they left.
 */

test("a hit leads with its title, then names language, bundle and trust", async ({ page }) => {
  await page.goto("/search?q=shade");
  const hit = page.getByRole("list", { name: "Results" }).locator(".okf-hit").first();
  const tops = await hit.evaluate((li) =>
    [".okf-hit__title", ".okf-hit__source", ".okf-excerpt", ".okf-hit__more"].map(
      (s) => li.querySelector(s)?.getBoundingClientRect().top ?? -1,
    ),
  );
  expect(tops.every((y) => y >= 0)).toBe(true);
  expect([...tops].sort((a, b) => a - b)).toEqual(tops);
  await expect(hit.locator(".okf-hit__bundle")).not.toBeEmpty();
  // Place, type and path wait behind one line.
  await expect(hit.locator(".okf-hit__path")).toBeHidden();
  await hit.getByText("Place and type").click();
  await expect(hit.locator(".okf-hit__path")).toHaveText(/^\/bundles\/[^/]+\/read\//);
});

test("the button Filter and the filters set share a line", async ({ page }) => {
  await page.goto("/search?q=shade&type=Task");
  const button = await page.getByText("Filter (1)").boundingBox();
  const chip = await page
    .getByRole("link", { name: "Remove the filter Type: Task" })
    .boundingBox();
  expect(button && chip).toBeTruthy();
  expect(Math.abs(button!.y + button!.height / 2 - (chip!.y + chip!.height / 2))).toBeLessThan(
    8,
  );
  // With a query the introduction makes room for the hits.
  await expect(page.getByText("Every page of every bundle")).toHaveCount(0);
  await page.goto("/search");
  await expect(page.getByText("Every page of every bundle")).toBeVisible();
});

test("no hit under a filter says that filters narrow the search", async ({ page }) => {
  await page.goto("/search?q=lamp&status=deprecated");
  await expect(page.locator(".okf-result-count")).toContainText(
    "The filters that are set narrow the search.",
  );
  await expect(
    page.getByRole("link", { name: "Remove the filter Status: Deprecated" }),
  ).toBeVisible();
});

test("a long question stays whole in the field", async ({ page }) => {
  const question =
    "How do I set up the lamp when the shade does not fit and the bulb stays dark after that?";
  await page.goto(`/search?q=${encodeURIComponent(question)}`);
  await expect(page.getByRole("searchbox", { name: "Search all bundles" })).toHaveValue(
    question,
  );
});

test("coming back from a hit restores the place in the results", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/search?q=lamp");
  const links = page.getByRole("list", { name: "Results" }).locator(".okf-hit__title a");
  const last = links.last();
  await last.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(100);
  await last.click();
  await expect(page).toHaveURL(/\/bundles\//);
  await page.goBack();
  await expect(page).toHaveURL(/\/search\?q=lamp$/);
  await expect
    .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
    .toBeLessThan(40);
});
