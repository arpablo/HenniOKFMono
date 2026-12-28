import { type Page, expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, READ, accessible } from "./accounts";

/**
 * The style variants. Choosing changes the layout for everyone, so these
 * tests run in a project of their own after all others, one after another,
 * and leave OKF chosen at the end.
 */

test.describe.configure({ mode: "serial" });

const CHOICE = "/settings/styles";

/**
 * The page is no wider than its window. A failure names the elements that
 * reach past the right edge, widest first.
 */
async function fits(page: Page, width: number) {
  const [scroll, wide] = await page.evaluate(() => {
    const edge = document.documentElement.clientWidth;
    const past = [...document.querySelectorAll("body *")]
      .map((e) => ({ e, right: e.getBoundingClientRect().right }))
      .filter(({ right }) => right > edge + 0.5)
      .sort((a, b) => b.right - a.right)
      .slice(0, 12)
      .map(
        ({ e, right }) =>
          `${Math.round(right)} ${e.tagName.toLowerCase()}.${String(e.getAttribute("class") ?? "").slice(0, 60)}`,
      );
    return [document.documentElement.scrollWidth, past] as const;
  });
  expect(scroll, wide.join("\n")).toBe(width);
}

/**
 * Opens another page right after a variant was applied. The page still takes
 * in its new state then, which WebKit counts as a navigation of its own that
 * breaks off the one of the test.
 */
async function leaveFor(page: Page, address: string) {
  await expect(async () => {
    await page.goto(address);
  }).toPass();
}

test.describe("as a guest", () => {
  test("the script names OKF; choosing and the page need an admin", async ({
    page,
    request,
  }) => {
    const script = await request.get("/style.js");
    expect(script.headers()["content-type"]).toContain("text/javascript");
    expect(await script.text()).toContain('"s":"okf"');
    expect((await request.put("/api/style", { data: { id: "okf" } })).status()).toBe(401);
    expect(
      (
        await request.put("/api/styles/mine", { data: { name: "x", base: "okf", values: {} } })
      ).status(),
    ).toBe(401);
    await page.goto(CHOICE);
    await expect(page).toHaveURL(/\/sign-in\?next=/);
  });
});

test.describe("as a user", () => {
  test.use({ storageState: AS_USER });

  test("choosing is refused, the page sends back home", async ({ page }) => {
    const answer = await page.request.put("/api/style", { data: { id: "okf" } });
    expect(answer.status()).toBe(403);
    await page.goto(CHOICE);
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test.afterAll(async ({ browser }) => {
    const context = await browser.newContext({ storageState: AS_ADMIN });
    await context.request.put("/api/style", { data: { id: "okf" } });
    await context.close();
  });

  const NIGHT = { name: "Night", base: "okf", values: { footer: "Read at night." } };

  test("previews and applies a variant of its own for everyone", async ({ page }) => {
    test.setTimeout(60_000); // Axe checks on the start pages and a reading page.
    expect((await page.request.put("/api/styles/night", { data: NIGHT })).status()).toBe(200);
    await page.goto("/");
    await page.getByRole("link", { name: "Settings" }).click();
    await page
      .getByRole("main")
      .getByRole("link", { name: /^Layout/ })
      .click();
    await expect(page).toHaveURL(CHOICE);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Layout");
    // Five variants are shipped, beside them stands the one of the admin.
    await expect(page.locator("[data-style-card]")).toHaveCount(6);
    await accessible(page);

    const html = page.locator("html");
    await page.getByRole("radio", { name: /^Night/ }).check({ force: true });
    await expect(html).toHaveAttribute("data-style-custom", "night");
    expect(await (await page.request.get("/style.js")).text()).not.toContain('"k":"night"');
    await page.getByRole("button", { name: "Cancel preview" }).click();
    await expect(html).not.toHaveAttribute("data-style-custom", "night");
    await page.getByRole("radio", { name: /^Night/ }).check({ force: true });
    await page.getByRole("button", { name: /Apply for everyone/ }).click();
    await expect(page.locator('[data-style-card="night"]')).toContainText("Chosen");

    // The start pages take the colours of the variant and stay accessible.
    await leaveFor(page, "/");
    await expect(html).toHaveAttribute("data-style-custom", "night");
    await expect(page.locator('[data-bundle="okf-acme-retail"] .okf-cover__art')).toHaveText(
      "AR",
    );
    await accessible(page);
    await page.setViewportSize({ width: 320, height: 844 });
    await fits(page, 320);
    await page.goto("/bundles/lamp-manual");
    await fits(page, 320);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("[data-bundle-home]")).toBeVisible();
    await accessible(page);
    await page.goto(`${READ}/guide/setup`);
    await expect(html).toHaveAttribute("data-style-custom", "night");
    await accessible(page);
    expect(await (await page.request.get("/style.js")).text()).toContain('"k":"night"');
  });

  test("the pictures follow the preview and the chosen layout", async ({ page }) => {
    await page.request.put("/api/style", { data: { id: "okf" } });
    await page.goto(CHOICE);
    const html = page.locator("html");
    const mark = page.locator(".site-brand__mark");
    await expect(mark).toHaveAttribute("src", /\/mark\.[^/]+\.svg$/);
    await page.getByRole("radio", { name: /^Rhino/ }).check({ force: true });
    await expect(mark).toHaveAttribute("src", /\/mark\.[^/]+\.webp$/);
    await page.getByRole("button", { name: "Cancel preview" }).click();
    await expect(mark).toHaveAttribute("src", /\/mark\.[^/]+\.svg$/);
    await page.getByRole("radio", { name: /^Playground/ }).check({ force: true });
    await page.getByRole("button", { name: /Apply for everyone/ }).click();
    await expect(page.locator('[data-style-card="playful"]')).toContainText("Chosen");

    // The way to another page inside the application keeps colours and pictures together.
    await page.locator(".site-brand").click();
    await expect(page).toHaveURL(/\/$/);
    const head = page.locator(".okf-picture--library-head");
    await expect(head).toHaveCount(1);
    const own = await head.getAttribute("src");
    await expect(html).toHaveAttribute("data-style", "playful");
    // The server renders the same picture, so nothing changes on loading.
    expect(await (await page.request.get("/")).text()).toContain(`src="${own}"`);

    // The layout changes elsewhere while the page is open: the page keeps
    // the one it began with until it loads again.
    await page.request.put("/api/style", { data: { id: "okf" } });
    await page.getByRole("link", { name: "All bundles" }).click();
    await expect(page).toHaveURL(/view=all/);
    await expect(html).toHaveAttribute("data-style", "playful");
    await expect(head).toHaveAttribute("src", own!);
    await page.reload();
    await expect(html).toHaveAttribute("data-style", "okf");
    await expect(head).not.toHaveAttribute("src", own!);
  });

  test("choosing for everyone takes away the own choice of the admin", async ({ page }) => {
    await page.request.put("/api/style", { data: { id: "okf" } });
    await page.request.put("/api/style/personal", { data: { id: "night" } });
    await page.goto(CHOICE);
    await expect(page.locator("[data-own-style]")).toContainText("Night");
    await page.getByRole("radio", { name: /^Night/ }).check({ force: true });
    await page.getByRole("button", { name: /Apply for everyone/ }).click();
    await expect(page.locator('[data-style-card="night"]')).toContainText("Chosen");
    await expect(page.locator("[data-own-style]")).toHaveCount(0);
    expect((await page.context().cookies()).some((c) => c.name === "okf-style")).toBe(false);
    await leaveFor(page, "/bundles/lamp-manual");
    await expect(page.locator("html")).toHaveAttribute("data-style-custom", "night");
    // Deleted, the variant leaves its base chosen.
    expect((await page.request.delete("/api/styles/night")).status()).toBe(200);
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-style-custom", /.+/);
  });

  test("saves a variant of its own with a name in the header, then deletes it", async ({
    page,
  }) => {
    await page.goto(CHOICE);
    await page.getByRole("radio", { name: /^OKF/ }).check({ force: true });
    const apply = page.getByRole("button", { name: /Apply for everyone/ });
    if (await apply.count()) await apply.click();
    await expect(page.locator("html")).toHaveAttribute("data-style", "okf");

    await page.getByRole("link", { name: "Customize the layout" }).click();
    await expect(page.getByRole("tablist")).toBeVisible();
    await accessible(page);

    // The safety messages: the preview shows three, in the form chosen.
    await page.getByRole("tab", { name: "Safety messages" }).click();
    const samples = page.locator(".okf-style-preview .okf-hazard");
    await expect(samples).toHaveCount(3);
    await page.getByRole("button", { name: "ISO 3864" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-hazard-form", "iso");
    await page.getByRole("button", { name: "Yes, collapsed" }).click();
    const panel = samples.first().locator(".okf-hazard__head");
    await expect(panel).toHaveAttribute("aria-expanded", "false");
    await expect(samples.first().getByText("Let the device cool down")).toBeHidden();
    await panel.click();
    await expect(panel).toHaveAttribute("aria-expanded", "true");
    await expect(samples.first().getByText("Let the device cool down")).toBeVisible();
    await accessible(page);
    await page.getByRole("button", { name: "No", exact: true }).click();
    await expect(panel).not.toHaveAttribute("role", "button");
    await page.getByRole("button", { name: "Subtle" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-hazard-form", /.+/);

    // Badges and buttons: form, fill and lettering act at once, on the preview too.
    await page.getByRole("tab", { name: "Badges and buttons" }).click();
    const badges = page.getByRole("group", { name: "Badges", exact: true });
    await badges.getByRole("button", { name: "Square" }).click();
    await badges.getByRole("button", { name: "Solid" }).click();
    await badges.getByRole("button", { name: "Capitals" }).click();
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-badge-shape", "square");
    await expect(html).toHaveAttribute("data-badge-fill", "solid");
    await expect(html).toHaveAttribute("data-badge-case", "upper");
    const badge = page.locator(".okf-style-preview .okf-badge--human-reviewed");
    await expect(badge).toHaveCSS("border-radius", "0px");
    await expect(badge).toHaveCSS("text-transform", "uppercase");
    await page.getByLabel("Human-reviewed as hex value").fill("#7a1f5c");
    await expect(badge).toHaveCSS("background-color", "rgb(122, 31, 92)");
    await page
      .getByRole("group", { name: "Buttons", exact: true })
      .getByRole("button", { name: "Pill" })
      .click();
    await expect(html).toHaveAttribute("data-button-shape", "pill");
    await expect(page.locator(".okf-style-preview .okf-button").first()).toHaveCSS(
      "border-radius",
      "999px",
    );
    await accessible(page);
    await page.getByRole("button", { name: "Discard" }).click();
    await expect(html).not.toHaveAttribute("data-badge-shape", /.+/);
    await expect(html).not.toHaveAttribute("data-button-shape", /.+/);

    await page.getByRole("tab", { name: "Header and footer" }).click();
    await page.getByLabel("Name in the header").fill("House handbook");
    await expect(page.locator('[data-shell="title"]')).toHaveText("House handbook");
    // A shipped variant can only be saved as a new layout.
    await expect(
      page.getByRole("button", { name: "Save and apply for everyone", exact: true }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Save as new layout" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Name").fill("House");
    await dialog.getByRole("button", { name: "Save and apply for everyone" }).click();

    await expect(page).toHaveURL(CHOICE);
    await expect(page.locator(`[data-style-card="house"]`)).toContainText("Chosen");
    await leaveFor(page, `${READ}/guide/setup`);
    await expect(page.locator("html")).toHaveAttribute("data-style-custom", "house");
    await expect(page.locator('[data-shell="title"]')).toHaveText("House handbook");
    const listed = await (await page.request.get("/api/styles")).json();
    expect(listed.styles.map((s: { id: string }) => s.id)).toEqual(["house"]);

    // A layout of its own: Save writes over it, Save as new layout asks for another name.
    await page.goto(CHOICE);
    await page.getByRole("link", { name: "Customize the layout" }).click();
    await page.getByRole("tab", { name: "Header and footer" }).click();
    await page.getByRole("textbox", { name: /^Name in the header/ }).fill("House book");
    await page.getByRole("button", { name: "Save as new layout" }).click();
    const again = page.getByRole("dialog");
    await again.getByLabel("Name").fill("House");
    await expect(again.getByText("exists already")).toBeVisible();
    await expect(
      again.getByRole("button", { name: "Save and apply for everyone" }),
    ).toBeDisabled();
    await again.getByRole("button", { name: "Cancel" }).click();
    await page
      .getByRole("button", { name: "Save and apply for everyone", exact: true })
      .click();
    await expect(page).toHaveURL(CHOICE);
    await page.goto(`${READ}/guide/setup`);
    await expect(page.locator('[data-shell="title"]')).toHaveText("House book");
    const kept = await (await page.request.get("/api/styles")).json();
    expect(kept.styles.map((s: { id: string }) => s.id)).toEqual(["house"]);

    await page.goto(CHOICE);
    await page.getByRole("button", { name: "Delete: House" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.locator(`[data-style-card="house"]`)).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-style", "okf");
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-style-custom", /.+/);
    await expect(page.locator('[data-shell="title"]')).not.toHaveText("House handbook");
  });

  test("an admin features, replaces and clears a bundle", async ({ page, browser }) => {
    const guest = await browser.newPage({ storageState: "e2e/welcome-seen.json" });
    const banner = page.locator(".okf-feature");
    const apply = page.locator("#featured button");
    await page.goto("/bundles/garden-guide");
    // Each map has a button of its own, with its title in the name.
    const feature = page.getByRole("button", { name: "Feature on home page", exact: true });
    await feature.click();
    const unfeature = page.getByRole("button", { name: "Remove from home page", exact: true });
    await expect(unfeature).toHaveAttribute("aria-pressed", "true");
    await unfeature.click();
    await expect(feature).toHaveAttribute("aria-pressed", "false");
    await page.goto("/");
    await expect(banner).toHaveCount(0);
    await page.goto("/bundles/garden-guide");
    await feature.click();
    await expect(unfeature).toBeVisible();
    await page.reload();
    await expect(unfeature).toHaveAttribute("aria-pressed", "true");
    await page.goto("/");
    await expect(banner.getByRole("heading")).toHaveText("Garden Guide");
    // The bundle in focus is the one head of the page, at its first level.
    await expect(page.locator(".okf-masthead")).toHaveCount(1);
    await expect(banner.getByRole("heading", { level: 1 })).toHaveCount(1);
    // The start page has no search field of its own: the bar carries the search.
    await expect(page.locator("main form[role=search]")).toHaveCount(0);
    // The banner has no bookmark: a reader uses the bookmarks of the browser.
    await expect(banner.getByRole("button")).toHaveCount(0);
    await guest.goto("/");
    await expect(guest.locator(".okf-feature button")).toHaveCount(0);
    await guest.locator(".okf-feature a").first().click();
    await expect(guest).toHaveURL(/bundles\/garden-guide$/);
    await expect(guest.getByRole("button", { name: "Feature on home page" })).toHaveCount(0);
    await guest.close();
    await page.goto("/settings?feature=lamp-manual");
    await expect(page.locator("#featured strong")).toHaveText("Garden Guide");
    await apply.click();
    await expect(banner.getByRole("heading")).toHaveText("Lamp Manual");
    await accessible(page);
    await page.setViewportSize({ width: 320, height: 844 });
    await fits(page, 320);
    await page.goto("/settings");
    await page.locator("#featured select").selectOption("");
    await apply.click();
    await expect(page.locator(".okf-masthead")).toBeVisible();
    await expect(banner).toHaveCount(0);
  });

  test("an admin features a map in place of its bundle", async ({ page, browser }) => {
    const banner = page.locator(".okf-feature");
    const bundle = page.getByRole("button", { name: "Feature on home page", exact: true });
    const map = page.getByRole("button", { name: "Feature on home page: Your first spring" });
    const unmap = page.getByRole("button", {
      name: "Remove from home page: Your first spring",
    });
    await page.goto("/bundles/garden-guide");
    await bundle.click();
    await expect(
      page.getByRole("button", { name: "Remove from home page", exact: true }),
    ).toBeVisible();
    // The map takes the place of the bundle, whose button says so at once.
    await map.click();
    await expect(unmap).toHaveAttribute("aria-pressed", "true");
    await expect(bundle).toHaveAttribute("aria-pressed", "false");
    await accessible(page);

    const guest = await browser.newPage({ storageState: "e2e/welcome-seen.json" });
    await guest.goto("/");
    const head = guest.locator(".okf-feature");
    await expect(head.getByRole("heading", { level: 1 })).toHaveText("Your first spring");
    await expect(head).toContainText("Map from Garden Guide");
    await expect(head).toContainText("from March to May");
    await head.getByRole("link").click();
    await expect(guest).toHaveURL(/garden-guide\/read\/pruning\?map=first-spring$/);
    await guest.goto("/bundles/garden-guide");
    await expect(guest.getByRole("button", { name: "Feature on home page" })).toHaveCount(0);
    await guest.close();

    await page.goto("/settings");
    await expect(page.locator("#featured strong")).toHaveText("Your first spring");
    await page
      .locator("#featured select")
      .selectOption({ label: "Garden Guide · garden-guide" });
    await page.locator("#featured button").click();
    await expect(banner.getByRole("heading")).toHaveText("Garden Guide");
    await page.goto("/settings");
    await page
      .locator("#featured select")
      .selectOption({ label: "Your first spring · Garden Guide" });
    await page.locator("#featured button").click();
    await expect(banner.getByRole("heading")).toHaveText("Your first spring");
    await page.setViewportSize({ width: 320, height: 844 });
    await fits(page, 320);
    await page.goto("/bundles/garden-guide");
    await unmap.click();
    await expect(map).toHaveAttribute("aria-pressed", "false");
    await page.goto("/");
    await expect(banner).toHaveCount(0);
  });
});
