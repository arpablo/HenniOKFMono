import { expect, test } from "@playwright/test";
import { AS_ADMIN, accessible } from "./accounts";

/**
 * The welcome page, the landing page of the viewer: the first visit to the
 * start page leads there once, the info sign leads there, the chapters,
 * roles and images are there, it is readable without JavaScript and speaks
 * German too.
 */

const FIRST_VISIT = { cookies: [], origins: [] };

test.describe("the first visit", () => {
  test.use({ storageState: FIRST_VISIT });

  test("leads the start page to the welcome page once", async ({ page, context }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/welcome$/);
    await expect(page.locator("h1")).toContainText("Trust it.");
    const cookie = (await context.cookies()).find((c) => c.name === "okf-welcome");
    expect(cookie?.value).toBe("seen");
    expect(cookie?.httpOnly).toBe(true);
    // "Open library" leads to the start page, which now stays.
    await page.getByRole("link", { name: "Open library" }).first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("h1")).not.toContainText("Trust it.");
  });

  test("does not interrupt a first visit to another page", async ({ page }) => {
    await page.goto("/tags");
    await expect(page).toHaveURL(/\/tags$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
  });

  test("leaves requests that are no pages alone", async ({ request }) => {
    const answer = await request.get("/llms.txt", { maxRedirects: 0 });
    expect(answer.status()).toBe(200);
    expect(answer.headers()["set-cookie"] ?? "").not.toContain("okf-welcome");
  });
});

test.describe("the page", () => {
  test("shows the chapters, the roles, the facts and loads every image", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/welcome");
    await expect(page.locator("h1")).toContainText("Welcome to the OKF Viewer");
    await expect(page.locator("article.welcome-chapter")).toHaveCount(8);
    await expect(page.locator(".welcome-facts li")).toHaveCount(3);
    for (const img of await page.locator(".welcome img:visible").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
        .toBeGreaterThan(0);
    }
    await expect(
      page.locator(".welcome-end").getByRole("link", { name: "About this viewer" }),
    ).toHaveAttribute("href", "/about");
    await accessible(page);
  });

  test("under Rhino its own pictures take the place of the photos", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/welcome");
    const photos = page.locator(".welcome img:visible");
    await expect(photos).toHaveCount(9);
    const before = await photos.evaluateAll((all) => all.map((e) => e.getAttribute("src")));
    await page.evaluate(() => document.documentElement.setAttribute("data-style", "rhino"));
    // One per chapter, the end, and the start below the stage.
    await expect(page.locator(".welcome img:visible")).toHaveCount(10);
    for (const img of await page.locator(".welcome img:visible").all()) {
      expect(before).not.toContain(await img.getAttribute("src"));
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
        .toBeGreaterThan(0);
    }
    await accessible(page);
  });

  test("the choice of a role shows what it does and where it begins", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/welcome");
    const panels = page.locator(".welcome-role-panel");
    await expect(panels).toHaveCount(3);
    // The reader is chosen first; one panel shows at a time.
    await expect(panels.filter({ visible: true })).toHaveCount(1);
    await expect(panels.filter({ visible: true })).toContainText("no account needed");
    await page.getByRole("radio", { name: "AI agent" }).check({ force: true });
    const agent = panels.filter({ visible: true });
    await expect(agent).toHaveCount(1);
    await expect(agent).toContainText("MCP endpoint");
    await expect(agent.getByRole("link", { name: /Start here: AI agent/ })).toHaveAttribute(
      "href",
      "/agents.md",
    );
  });

  test("the demonstration shows the tier that is chosen", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/welcome");
    const shown = page.locator(".welcome-tier").filter({ visible: true });
    await expect(shown).toHaveCount(1);
    await expect(shown.locator(".welcome-badge")).toHaveText("Human-reviewed");
    await page.getByRole("radio", { name: "Unverified" }).check({ force: true });
    await expect(shown).toHaveCount(1);
    await expect(shown.locator(".welcome-badge")).toHaveText("Unverified");
    await expect(shown.locator(".welcome-yaml")).toContainText("2026-12-06");
  });

  test("lists every feature and copies the sentences for a language model", async ({
    page,
    context,
    baseURL,
    browserName,
  }) => {
    // Only Chromium lets a test grant the clipboard and read it.
    const readable = browserName === "chromium";
    if (readable) await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/welcome");
    await expect(page.locator(".welcome-group")).toHaveCount(8);
    await page.getByRole("link", { name: "Install it" }).click();
    const install = page.locator("#welcome-install");
    await expect(install.locator(".welcome-prompt__text")).toContainText(
      `${baseURL}/install.md`,
    );
    await install.getByRole("button", { name: "Copy" }).click();
    await expect(install.locator("[role=status]")).toHaveText("Copied.");
    if (readable) {
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied).toContain("/install.md");
    }
    await expect(install.getByRole("link", { name: "Read the instructions" })).toHaveAttribute(
      "href",
      "/install.md",
    );

    await page.getByRole("link", { name: "Connect your AI" }).click();
    const connect = page.locator("#welcome-connect");
    await expect(connect.locator(".welcome-prompt__text")).toContainText(
      `${baseURL}/connect.md`,
    );
    await connect.getByRole("button", { name: "Copy" }).click();
    await expect(connect.locator("[role=status]")).toHaveText("Copied.");
    if (readable) {
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied).toContain("/connect.md");
    }
    const guide = await page.request.get(
      (await connect.getByRole("link").getAttribute("href")) ?? "",
    );
    expect(await guide.text()).toMatch(/^# Connect yourself to the OKF Viewer/);
  });

  test("is readable without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/welcome");
    const last = page.locator("article.welcome-chapter").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last.locator(".welcome-text")).toHaveCSS("opacity", "1");
    await expect(page.locator("html")).not.toHaveClass(/welcome-js/);
    await context.close();
  });

  test("speaks German", async ({ context, page, baseURL }) => {
    await context.addCookies([{ name: "okf-locale", value: "de", url: baseURL! }]);
    await page.goto("/welcome");
    await expect(page.locator("h1")).toContainText("Vertrauen.");
    await expect(page.getByRole("link", { name: "Bibliothek öffnen" }).first()).toBeVisible();
  });
});

test("the info sign leads to the welcome page", async ({ page }) => {
  await page.goto("/tags");
  await page.getByRole("link", { name: "Introduction" }).first().click();
  await expect(page).toHaveURL(/\/welcome$/);
  await expect(page.getByRole("link", { name: "Introduction" }).first()).toHaveAttribute(
    "aria-current",
    "page",
  );
  // The page about the viewer stays reachable from the footer.
  await page.locator("footer").getByRole("link", { name: "About this viewer" }).click();
  await expect(page).toHaveURL(/\/about$/);
});

test.describe("as admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("sees the same welcome page", async ({ page }) => {
    await page.goto("/welcome");
    await expect(page.locator("h1")).toContainText("Read it.");
  });
});
