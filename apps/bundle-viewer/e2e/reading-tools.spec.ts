import { test, expect } from "@playwright/test";
import { AS_READER, AS_ADMIN, READ } from "./accounts";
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
  await details.focus();
  await details.press("Control+k");
  await expect(page.locator(".okf-search-field__input")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(details).toBeFocused();
  // Folding the contents is what is left of the mode on a desktop.
  await page.getByRole("button", { name: "collapse" }).click();
  await expect(page.getByRole("navigation", { name: "Contents" })).toBeHidden();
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
test("private bookmarks and opt-in reading history", async ({ browser }) => {
  const page = await browser.newPage({ storageState: AS_READER });
  await page.goto(care);
  await page.getByRole("button", { name: "Bookmark", exact: true }).click();
  await expect(page.getByRole("button", { name: "Remove bookmark" })).toBeVisible();
  await page.goto("/favorites");
  const saved = page.getByRole("region", { name: "Private bookmarks" });
  const history = page.getByRole("region", { name: "Reading history" });
  await expect(saved.locator("a")).toHaveAttribute("href", care);
  await expect(history.locator("a")).toHaveCount(0);
  await history.getByText("Enable history").click();
  await expect(history.getByText("Pause history")).toBeVisible();
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith(care)),
    saved.locator("a").click(),
  ]);
  await page.setViewportSize({ width: 390, height: 450 });
  const section = page.getByRole("heading", { name: "Once a month" });
  const anchor = await section.getAttribute("id");
  expect(anchor).toBeTruthy();
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith(care)),
    section.evaluate((h) => h.scrollIntoView({ block: "start" })),
  ]);
  await page.goto("/favorites");
  await expect(history.locator("a")).toHaveAttribute("href", care + "#" + anchor);
  await history.getByText("Pause history").click();
  await expect(history.getByText("Enable history")).toBeVisible();
  await page.goto(READ + "/guide/setup");
  await page.goto("/favorites");
  await expect(history.locator("a")).toHaveCount(1);
  const admin = await browser.newPage({ storageState: AS_ADMIN });
  await admin.goto("/favorites");
  await expect(
    admin.locator("section[aria-labelledby=bookmarks] a, section[aria-labelledby=history] a"),
  ).toHaveCount(0);
  await admin.close();
  await history.getByText("Clear history", { exact: true }).click();
  await history.getByText("Permanently clear history").click();
  await expect(history.locator("a")).toHaveCount(0);
  await saved.getByText("Remove bookmark").click();
  await expect(saved.locator("a")).toHaveCount(0);
  await page.close();
});
