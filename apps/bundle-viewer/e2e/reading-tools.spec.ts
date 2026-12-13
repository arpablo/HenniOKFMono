import { test, expect } from "@playwright/test";
import { AS_READER, AS_ADMIN, READ } from "./accounts";
const care = READ + "/guide/care";
test("reading mode and keyboard search preserve focus for guests", async ({ page }) => {
  await page.goto(care);
  await expect(page.getByRole("button", { name: "Bookmark" })).toHaveCount(0);
  const mode = page.getByRole("button", { name: "Reading mode" });
  await mode.click();
  const exit = page.getByRole("button", { name: "Exit reading mode" });
  const toc = page.locator("aside").first();
  await expect(toc).toBeHidden();
  await exit.press("Control+k");
  await expect(page.locator(".okf-search-field__input")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(exit).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toc).toBeVisible();
  await expect(mode).toBeVisible();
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
