import { type Page, expect, test } from "@playwright/test";
import { accessible } from "./accounts";

/** The reader of a map: its outline, the concepts that open in place, the levels of the headings. */

const READER = "/bundles/garden-guide/reader/first-spring";

/** The levels of the headings of the article, in order, with their text. */
const outline = (page: Page) =>
  page
    .locator("article")
    .locator("h1, h2, h3, h4, h5, h6")
    .evaluateAll((all) =>
      all.map((h) => `${h.tagName[1]} ${h.textContent!.replace("▶", "").trim()}`),
    );

test("opens and closes the concepts of a map in place", async ({ page }) => {
  await page.goto("/bundles/garden-guide");
  await page.getByRole("link", { name: "Read as one text: Your first spring" }).click();
  await expect(page).toHaveURL(new RegExp(`${READER}$`));
  expect(await outline(page)).toEqual([
    "1 Your first spring",
    "2 Prune the roses",
    "2 Mow the lawn",
    "2 Water the beds",
  ]);

  const prune = page.getByRole("button", { name: "Prune the roses" });
  await expect(prune).toHaveAttribute("aria-expanded", "false");
  await prune.click();
  await expect(prune).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Cut each shoot above a bud")).toBeVisible();
  expect(await outline(page)).toEqual([
    "1 Your first spring",
    "2 Prune the roses",
    "3 How",
    "2 Mow the lawn",
    "2 Water the beds",
  ]);
  // Unfolded: while it swings open, the text is paler.
  await expect
    .poll(() =>
      page.locator("article").evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
  await accessible(page);

  // Another page and back: the concept is still open.
  await page.getByRole("link", { name: "Page by page" }).click();
  await expect(page).toHaveURL(/read\/pruning\?map=first-spring$/);
  await page.goBack();
  await expect(page.getByText("Cut each shoot above a bud")).toBeVisible();
  await prune.click();
  await expect(page.getByText("Cut each shoot above a bud")).toHaveCount(0);
});

test("opens all concepts and closes them again", async ({ page }) => {
  await page.goto(READER);
  await page.getByRole("button", { name: "Open all" }).click();
  await expect(page.locator("article button[aria-expanded=true]")).toHaveCount(3);
  // The text alone: the description and what is known about the page stay on the page.
  await expect(page.getByText("Mow once a week from spring to autumn.")).toHaveCount(0);
  await expect(page.locator(".okf-badges")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "After mowing", level: 3 })).toBeVisible();
  const levels = (await outline(page)).map((h) => Number(h[0]));
  levels.reduce((above, level) => {
    expect(level).toBeLessThanOrEqual(above + 1);
    return level;
  }, 0);
  await page.getByRole("button", { name: "Close all" }).click();
  await expect(page.locator("article button[aria-expanded=true]")).toHaveCount(0);
});

test("leads from a page of the map to its place in the reader", async ({ page }) => {
  await page.goto("/bundles/garden-guide/read/mowing?map=first-spring");
  await page.getByRole("link", { name: "Read as one text" }).click();
  await expect(page).toHaveURL(/first-spring#entry-mowing$/);
  await expect(page.getByRole("button", { name: "Mow the lawn" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(page.getByRole("heading", { name: "After mowing" })).toBeVisible();
});

test("stands at the entry of a link without a frame, and shows the focus from the next key on", async ({
  page,
}) => {
  await page.goto("/bundles/garden-guide/read/mowing?map=first-spring");
  await page.getByRole("link", { name: "Read as one text" }).click();
  const heading = page.getByRole("heading", { name: "Mow the lawn" });
  const button = page.getByRole("button", { name: "Mow the lawn" });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS("outline-style", "none");
  await expect(button).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");

  // The same when the address itself names the entry.
  await page.goto("/bundles/garden-guide");
  await page.goto(`${READER}#entry-mowing`);
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS("outline-style", "none");
  await expect(button).toHaveCSS("outline-style", "none");
});

test("fits a phone, and knows no reader for a page that is no map", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(READER);
  await page.getByRole("button", { name: "Open all" }).click();
  await expect(page.getByRole("heading", { name: "After mowing" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    320,
  );
  const missing = await page.goto("/bundles/garden-guide/reader/mowing");
  expect(missing?.status()).toBe(404);
});

test("gives the map as an e-book, with the title of the map as its name", async ({ page }) => {
  await page.goto(READER);
  const waiting = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download as e-book" }).click();
  const book = await waiting;
  expect(book.suggestedFilename()).toBe("Your-first-spring.epub");
  const answer = await page.request.get("/bundles/garden-guide/ebook/first-spring");
  expect(answer.headers()["content-type"]).toBe("application/epub+zip");
  expect((await answer.body()).subarray(30, 58).toString()).toBe(
    "mimetypeapplication/epub+zip",
  );
  const missing = await page.request.get("/bundles/garden-guide/ebook/mowing");
  expect(missing.status()).toBe(404);
});

test("lays the map out in pages to print, with left and right pages", async ({ page }) => {
  await page.goto(READER);
  await page.getByRole("link", { name: "Save as PDF" }).click();
  await expect(page).toHaveURL(/\/bundles\/garden-guide\/print\/first-spring$/);
  const save = page.getByRole("button", { name: "Print or save as PDF" });
  await expect(save).toBeEnabled();
  // The title, the contents and a page for each of the three concepts.
  await expect(page.getByRole("status")).toHaveText("5 pages");
  await accessible(page);

  await page.getByLabel("Paper").selectOption("a5");
  await expect(page).toHaveURL(/paper=a5/);
  await expect(save).toBeEnabled();
  await page.getByLabel("Left and right pages").check();
  await expect(page).toHaveURL(/paper=a5&facing=1/);
  await expect(save).toBeEnabled();
  const sheet = await page.locator("paged-page").first().boundingBox();
  expect(Math.round((sheet!.width / 96) * 25.4)).toBe(148);
  // The text of a right page begins further in than that of a left one.
  const inset = (title: string) =>
    page
      .locator("paged-page", { has: page.getByRole("heading", { name: title }) })
      .evaluate((sheet, name) => {
        const all = [...sheet.querySelectorAll("h1, h2")];
        const heading = all.find((h) => h.textContent === name)!;
        return heading.getBoundingClientRect().left - sheet.getBoundingClientRect().left;
      }, title);
  expect(await inset("Prune the roses")).toBeGreaterThan((await inset("Contents")) + 10);

  // WebKit would print a page white whose content may be skipped off the screen.
  await page.emulateMedia({ media: "print" });
  const last = page.locator("paged-page").last();
  await expect(last).toHaveCSS("content-visibility", "visible");
  const number = await last.evaluate(
    (sheet) =>
      getComputedStyle(sheet.shadowRoot!.querySelector("#bottom-right")!, "::before").content,
  );
  expect(number).toBe('"5"');

  await page.emulateMedia({ media: null });

  // The panel stays open while the pages are laid out anew.
  await page.getByText("Layout", { exact: true }).click();
  await page.getByLabel("Margins").selectOption("own");
  await expect(page).toHaveURL(/margins=own/);
  await expect(page.getByLabel("Inside (mm)")).toHaveValue("20");
  await accessible(page);
  await page.getByLabel("Inside (mm)").fill("35");
  await page.getByLabel("Inside (mm)").press("Enter");
  await expect(page).toHaveURL(/inner=35/);
  await page.getByLabel("Title page").uncheck();
  await expect(page).toHaveURL(/cover=0/);
  await expect(page.getByRole("status")).toHaveText("4 pages");
  // This browser keeps the choice for the next map, and a visitor cannot make it the default.
  await page.goto("/bundles/garden-guide/print/first-spring");
  await expect(page.getByRole("status")).toHaveText("4 pages");
  await expect(page.getByLabel("Inside (mm)")).toHaveValue("35");
  await expect(page.getByRole("link", { name: /default for everybody/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Back to the default" }).click();
  await expect(page.getByRole("status")).toHaveText("5 pages");
  await expect(page.getByLabel("Paper")).toHaveValue("a4");

  const missing = await page.request.get("/bundles/garden-guide/print/mowing");
  expect(missing.status()).toBe(404);
});

test("no line of a PDF falls out of its page when concepts follow one another", async ({
  page,
}) => {
  // Large type on small paper, so that lists and concepts break across pages.
  await page.goto("/bundles/garden-guide/print/first-spring?paper=a5&breaks=0&size=16");
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeEnabled();
  const pages = await page.locator("paged-page").evaluateAll((all) =>
    all.map((sheet) => {
      sheet.scrollIntoView();
      const area = sheet.shadowRoot!.querySelector(".page-area")!.getBoundingClientRect();
      const lines: DOMRect[] = [];
      const texts = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      while (texts.nextNode()) {
        const text = texts.currentNode as Text;
        const range = document.createRange();
        range.setStart(text, 0);
        range.setEnd(text, text.data.trimEnd().length);
        if (text.parentElement!.closest(".book")) lines.push(...range.getClientRects());
      }
      return {
        below: Math.max(...lines.map((line) => line.bottom)) - area.bottom,
        margins: [
          ...sheet.querySelectorAll<HTMLElement>(".book, .book > .chapter:first-child"),
        ].map((element) => element.style.marginTop),
      };
    }),
  );
  expect(pages.length).toBeGreaterThan(4);
  expect(pages.filter(({ below }) => below > 1.5)).toEqual([]);
  // WebKit would draw such a margin at the top of a page, below which the lines were not counted.
  expect(pages.flatMap(({ margins }) => margins).filter((margin) => margin !== "0px")).toEqual(
    [],
  );
});

test("opens the contents of a bundle as one text, with every index below", async ({ page }) => {
  await page.goto("/bundles/garden-guide");
  await page.getByRole("link", { name: "Read as one text: Contents" }).click();
  await expect(page).toHaveURL(/\/bundles\/garden-guide\/reader$/);
  // The map is left out, and the index of the hazards is the heading of its page.
  expect(await outline(page)).toEqual([
    "1 Garden Guide",
    "2 Water the beds",
    "2 Prune the roses",
    "2 Mow the lawn",
    "2 Hazards",
    "3 Cuts from sharp blades",
  ]);
  await page.getByRole("button", { name: "Open all" }).click();
  await expect(page.locator("article button[aria-expanded=true]")).toHaveCount(4);
  await expect(page.getByText("Cut each shoot above a bud")).toBeVisible();
  await expect
    .poll(() =>
      page.locator("article").evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
  await accessible(page);

  const book = await page.request.get("/bundles/garden-guide/ebook");
  expect(book.headers()["content-type"]).toBe("application/epub+zip");
  await page.getByRole("link", { name: "Save as PDF" }).click();
  await expect(page).toHaveURL(/\/bundles\/garden-guide\/print$/);
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeEnabled();

  // The page of an index leads to its own reader, and from there to its first page.
  await page.goto("/bundles/garden-guide/read/hazards");
  await page.getByRole("link", { name: "Read as one text" }).click();
  await expect(page).toHaveURL(/\/reader\/hazards$/);
  await page.getByRole("link", { name: "Page by page" }).click();
  await expect(page).toHaveURL(/\/read\/hazards\/sharp-blades$/);
});
