import { test, expect } from "@playwright/test";
import { AS_READER, READ, hydrated } from "./accounts";
const care = READ + "/guide/care";
test("the keyboard search returns the focus, and there is no reading mode", async ({
  page,
}) => {
  await page.goto(care);
  await expect(page.getByRole("button", { name: "Bookmark" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reading mode" })).toHaveCount(0);
  const details = page
    .locator(".okf-page-head__actions")
    .getByRole("button", { name: "Page details" });
  await hydrated(details);
  await details.focus();
  await details.press("Control+k");
  await expect(page.locator(".okf-search-field__input")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(details).toBeFocused();
  // Folding the contents is what is left of the mode on a desktop.
  await page.getByRole("button", { name: "collapse", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Contents" })).toBeHidden();
});
test("the current page stays in view in the contents", async ({ page }) => {
  // A window too low for the contents of the bundle.
  await page.setViewportSize({ width: 1280, height: 320 });
  const contents = page.locator("aside").getByRole("navigation", { name: "Contents" });
  const current = contents.locator('[aria-current="page"]');
  const read = "/bundles/okf-acme-retail/read";
  // Opened by its address.
  await page.goto(`${read}/policies/margin-standard`);
  await expect(current).toHaveAttribute("href", `${read}/policies/margin-standard`);
  await expect(current).toBeInViewport({ ratio: 1 });
  // Chosen in the contents: they do not go back to their beginning.
  const next = contents.locator(`a[href="${read}/policies/revenue-recognition"]`);
  await next.click();
  await page.waitForURL(`**${read}/policies/revenue-recognition`);
  await expect(current).toHaveAttribute("href", `${read}/policies/revenue-recognition`);
  await expect(current).toBeInViewport({ ratio: 1 });
  const scrolled = () =>
    contents.evaluate((nav) => nav.closest<HTMLElement>(".fixed")!.scrollTop);
  expect(await scrolled()).toBeGreaterThan(0);
  // The window itself stays at the top of the page.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // In the drawer of a narrow screen too.
  await page.setViewportSize({ width: 390, height: 320 });
  await page.getByRole("button", { name: "Contents" }).click();
  await expect(page.locator('#reading-toc [aria-current="page"]')).toBeInViewport({ ratio: 1 });
});
test("the panel shows the same on the previous and the next page", async ({ page }) => {
  const read = "/bundles/okf-acme-retail/read";
  // Pinned, low enough that its details scroll.
  await page.setViewportSize({ width: 1600, height: 500 });
  await page.goto(`${read}/metrics/revenue`);
  await page.getByRole("button", { name: "Page details" }).click();
  await page.getByRole("button", { name: "Pin" }).click();
  const column = page.locator('[data-page-panel-mode="pinned"] aside');
  const provenance = column.locator("#okf-provenance");
  const frontMatter = column.locator(".okf-front-matter");
  await provenance.locator("summary").click();
  await column.getByRole("tab", { name: "Technical" }).click();
  await frontMatter.locator("summary").click();
  // The front matter at the upper edge, whatever stands above it.
  const fromTop = () =>
    frontMatter.evaluate(
      (el) =>
        el.getBoundingClientRect().top -
        el.closest("aside")!.querySelector('[role="tablist"]')!.getBoundingClientRect().bottom,
    );
  await column.evaluate((aside) => {
    const el = aside.querySelector(".okf-front-matter")!;
    aside.scrollTop +=
      el.getBoundingClientRect().top -
      aside.querySelector('[role="tablist"]')!.getBoundingClientRect().bottom +
      20;
  });
  const before = await fromTop();
  const first = page.url();
  for (const way of ["next", "prev"]) {
    const from = page.url();
    await page.locator(`.okf-neighbour[rel="${way}"]`).click();
    await expect(page).not.toHaveURL(from);
    await expect(provenance).toHaveAttribute("open", "");
    await expect(frontMatter).toHaveAttribute("open", "");
    await expect.poll(fromTop).toBeCloseTo(before, 0);
  }
  expect(page.url()).toBe(first);
  await column.getByRole("tab", { name: "Overview" }).click();
  // What is folded again stays folded.
  await provenance.locator("summary").click();
  await expect(provenance).not.toHaveAttribute("open");
  await page.locator('.okf-neighbour[rel="next"]').click();
  await expect(page).not.toHaveURL(first);
  await expect(frontMatter).toHaveAttribute("open", "");
  await expect(provenance).not.toHaveAttribute("open");
  // The graph of a page keeps its two steps on the next one.
  await column.getByRole("tab", { name: "Connections" }).click();
  await column.getByRole("link", { name: "Graph of this page" }).click();
  await page.getByLabel("Two steps").check();
  await page.getByRole("link", { name: "Back to the page" }).click();
  await page.locator('.okf-neighbour[rel="prev"]').click();
  await expect(page).toHaveURL(first);
  await column.getByRole("link", { name: "Graph of this page" }).click();
  await expect(page.getByLabel("Two steps")).toBeChecked();
});
test("a link into the pinned panel scrolls the panel, not the page", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 500 });
  await page.goto("/bundles/okf-acme-retail/read/metrics/gross-margin");
  await page.getByRole("button", { name: "Page details" }).click();
  await page.getByRole("button", { name: "Pin" }).click();
  const column = page.locator('[data-page-panel-mode="pinned"] aside');
  const place = () => page.evaluate(() => window.scrollY);
  /**
   * How far the top of an element is from the lower edge of the tabs of the
   * panel. A browser may round where it scrolls to, so less than a pixel may be left.
   */
  const fromTabs = (selector: string) =>
    column.evaluate(
      (aside, s) =>
        Math.abs(
          aside.querySelector(s)!.getBoundingClientRect().top -
            aside.querySelector('[role="tablist"]')!.getBoundingClientRect().bottom,
        ),
      selector,
    );
  // The badge: the first click unfolds the provenance, the second finds it open.
  const badge = page.locator("article .okf-badges").getByRole("button");
  await badge.scrollIntoViewIfNeeded();
  const atBadge = await place();
  for (let i = 0; i < 2; i++) {
    await column.evaluate((aside) => (aside.scrollTop = 0));
    await badge.click();
    await expect(column.locator("#okf-provenance")).toHaveAttribute("open", "");
    await expect.poll(() => fromTabs("#okf-provenance")).toBeLessThan(1);
    expect(await place()).toBe(atBadge);
  }
  // A link to a source, the same way.
  const link = page.locator('article a[href^="#source-"]').first();
  const source = (await link.getAttribute("href"))!;
  await link.scrollIntoViewIfNeeded();
  const atLink = await place();
  expect(atLink).toBeGreaterThan(0);
  for (let i = 0; i < 2; i++) {
    await column.evaluate((aside) => (aside.scrollTop = 0));
    await link.click();
    await expect(column.locator(source)).toBeVisible();
    await expect.poll(() => fromTabs(source)).toBeLessThan(1);
    expect(await place()).toBe(atLink);
  }
});
test("the panel over the page stays open on the next page, on a phone it closes", async ({
  page,
}) => {
  const setup = READ + "/guide/setup";
  await page.goto(setup);
  await page.locator(".okf-content").getByRole("link", { name: "care for the lamp" }).click();
  await expect(page).toHaveURL(new RegExp(`${care}$`));
  const panel = page.getByRole("dialog", { name: "Page details" });
  await page.getByRole("button", { name: "Page details" }).click();
  await panel.locator("#okf-provenance summary").click();
  // The browser reports the unfolding a frame later, sooner than a reader can go back.
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${setup}$`));
  await expect(panel).toBeVisible();
  await expect(panel.locator("#okf-provenance")).toHaveAttribute("open", "");
  // Closed, it stays closed, and opens as it was.
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.goForward();
  await expect(page).toHaveURL(new RegExp(`${care}$`));
  await expect(panel).toBeHidden();
  await page.setViewportSize({ width: 390, height: 700 });
  await page.getByRole("button", { name: "Page details" }).click();
  await expect(panel.locator("#okf-provenance")).toHaveAttribute("open", "");
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${setup}$`));
  await expect(panel).toBeHidden();
});
test("on a narrow screen the header and the reading bar leave on the way down", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto(care);
  const header = page.locator("header.okf-shell-header");
  const bar = page.getByRole("navigation", { name: "Location in the bundle" });
  const scroll = (y: number) => page.evaluate((to) => window.scrollTo(0, to), y);
  await expect(header).toBeInViewport();
  await expect(bar).toBeInViewport();
  // A short way down they stay, further down they leave.
  await scroll(100);
  await expect(header).toBeInViewport();
  await scroll(400);
  await scroll(600);
  await expect(page.locator("html")).toHaveAttribute("data-okf-bars-away", "");
  await expect(header).not.toBeInViewport();
  await expect(bar).not.toBeInViewport();
  // The way up brings them back.
  await scroll(500);
  await expect(header).toBeInViewport();
  await expect(bar).toBeInViewport();
  // So does the keyboard, when it reaches one of them.
  await scroll(700);
  await expect(header).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await page.getByRole("button", { name: "Contents" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(bar).toBeInViewport();
  // A section of the address lands below the header and the bar, not under them.
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto(care);
  const id = await page.getByRole("heading", { name: "Once a month" }).getAttribute("id");
  await page.goto(`${care}#${id}`);
  const section = page.getByRole("heading", { name: "Once a month" });
  await expect(section).toBeInViewport();
  const covered = await page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>(
      'nav[aria-label="Location in the bundle"]:not(.okf-breadcrumbs)',
    );
    const bars = [document.querySelector("header"), bar?.closest(".sticky")];
    return Math.max(...bars.map((b) => b?.getBoundingClientRect().bottom ?? 0));
  });
  expect((await section.boundingBox())!.y).toBeGreaterThanOrEqual(covered);
  // On a desktop nothing leaves.
  await page.setViewportSize({ width: 1280, height: 500 });
  await scroll(300);
  await scroll(700);
  await expect(header).toBeInViewport();
  await expect(page.locator("html")).not.toHaveAttribute("data-okf-bars-away", "");
});
test("no reading history and no bookmarks of the viewer", async ({ browser }) => {
  const page = await browser.newPage({ storageState: AS_READER });
  await page.goto(care);
  // A reader keeps bookmarks in the browser; the viewer offers none.
  await expect(page.getByRole("button", { name: "Bookmark" })).toHaveCount(0);
  await page.goto("/favorites");
  await expect(page.locator("h1")).toHaveText("Favorites");
  await expect(page.getByRole("region", { name: "Private bookmarks" })).toHaveCount(0);
  // The viewer keeps no record of what an account read.
  await expect(page.getByText("Reading history")).toHaveCount(0);
  await expect(page.getByText("Enable history")).toHaveCount(0);
  await page.goto(READ.replace(/\/read$/, ""));
  await expect(page.locator("[data-bundle-resume]")).toHaveCount(0);
  await page.close();
});
test("a link to an image opens it over the page, with a way to close it", async ({ page }) => {
  await page.goto(READ + "/guide/setup");
  await page.goto(care);
  const link = page.getByRole("link", { name: "The whole lamp" });
  await expect(link).toHaveAttribute("aria-haspopup", "dialog");
  const dialog = page.locator("dialog.okf-image-viewer");
  await link.click();
  await expect(dialog.getByRole("img", { name: "The whole lamp" })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${care}$`));
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(link).toBeFocused();
  // By keyboard too.
  await link.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
test("an open image does not stay over the page one goes back to", async ({ page }) => {
  await page.goto(READ + "/guide/setup");
  const contents = page.locator("aside").getByRole("navigation", { name: "Contents" });
  await contents.locator(`a[href="${care}"]`).click();
  await page.waitForURL(`**${care}`);
  await page.getByRole("link", { name: "The whole lamp" }).click();
  await expect(page.locator("dialog.okf-image-viewer")).toBeVisible();
  await page.goBack();
  await page.waitForURL("**/guide/setup");
  await expect(page.locator("dialog.okf-image-viewer")).toBeHidden();
});
