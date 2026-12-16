import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, READ, accessible } from "./accounts";

/**
 * The style variants. Choosing changes the layout for everyone, so these
 * tests run in a project of their own after all others, one after another,
 * and leave OKF chosen at the end.
 */

test.describe.configure({ mode: "serial" });

const CHOICE = "/settings/styles";

test.describe("as a guest", () => {
  test("the script names OKF; choosing and the page need an admin", async ({
    page,
    request,
  }) => {
    const script = await request.get("/style.js");
    expect(script.headers()["content-type"]).toContain("text/javascript");
    expect(await script.text()).toContain('"s":"okf"');
    expect((await request.put("/api/style", { data: { id: "standard" } })).status()).toBe(401);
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
    const answer = await page.request.put("/api/style", { data: { id: "standard" } });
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

  test("previews and applies the shipped alternatives for everyone", async ({ page }) => {
    test.setTimeout(60_000); // Six previews and axe checks on the home and reading pages.
    await page.goto("/");
    await page.getByRole("link", { name: "Settings" }).click();
    await page
      .getByRole("main")
      .getByRole("link", { name: /^Layout/ })
      .click();
    await expect(page).toHaveURL(CHOICE);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Layout");
    await accessible(page);

    for (const name of ["Standard", "Prism", "Carbon", "Salvia", "Elegant"]) {
      const id = name.toLowerCase();
      await page.getByRole("radio", { name: new RegExp(`^${name}`) }).check({ force: true });
      await expect(page.locator("html")).toHaveAttribute("data-style", id);
      expect(await (await page.request.get("/style.js")).text()).not.toContain(`"s":"${id}"`);
      await page.getByRole("button", { name: "Cancel preview" }).click();
      await expect(page.locator("html")).not.toHaveAttribute("data-style", id);
      await page.getByRole("radio", { name: new RegExp(`^${name}`) }).check({ force: true });
      await page.getByRole("button", { name: /Apply for everyone/ }).click();
      await expect(page.locator(`[data-style-card="${id}"]`)).toContainText("Chosen");
      if (["prism", "carbon", "salvia"].includes(id)) {
        await page.goto("/");
        const home = page.locator(".library-" + id);
        await expect(home).toBeVisible();
        await expect(home.locator(".library-artwork")).toHaveAttribute(
          "src",
          "/layouts/" + id + ".svg",
        );
        await expect(home.locator('[data-folder="garden"] img')).toHaveAttribute(
          "src",
          /^\/folder-image\/garden/,
        );
        const cover = home.locator('[data-bundle="okf-acme-retail"] .catalog-cover');
        if (id === "carbon") await expect(cover.locator("svg")).toBeVisible();
        else {
          await expect(cover).toHaveAttribute("data-initials", "AR");
          await expect(cover.locator("svg")).toBeHidden();
        }
        await expect(home.locator(".library-artwork")).toHaveJSProperty("complete", true);
        expect(
          await home
            .locator(".library-artwork")
            .evaluate((el: HTMLImageElement) => el.naturalWidth),
        ).toBeGreaterThan(0);
        await accessible(page);
        await page.setViewportSize({ width: 320, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await home.getByRole("searchbox").fill("setup");
        await home.getByRole("searchbox").press("Enter");
        await expect(page).toHaveURL(/search\?q=setup/);
        await page.setViewportSize({ width: 1280, height: 800 });
        // The start page of a bundle takes up the layout too.
        await page.goto("/bundles/lamp-manual");
        await expect(page.locator(`[data-bundle-home].bundle-${id}`)).toBeVisible();
        await accessible(page);
      }
      if (!["prism", "carbon", "salvia"].includes(id)) {
        await page.goto("/bundles/lamp-manual");
        await expect(page.locator("[data-bundle-home]")).not.toHaveAttribute("data-layout");
      }
      await page.goto(`${READ}/guide/setup`);
      await expect(page.locator("html")).toHaveAttribute("data-style", id);
      await accessible(page);
      expect(await (await page.request.get("/style.js")).text()).toContain(`"s":"${id}"`);
      await page.goto(CHOICE);
    }
    await expect(page.locator("html")).toHaveAttribute(
      "data-header",
      "ground text muted accent",
    );
  });

  test("choosing for everyone takes away the own choice of the admin", async ({ page }) => {
    const before = ((await (await page.request.get("/api/style")).json()) as { id: string }).id;
    await page.request.put("/api/style/personal", { data: { id: "prism" } });
    await page.goto(CHOICE);
    await expect(page.locator("[data-own-style]")).toContainText("Prism");
    await page.getByRole("radio", { name: /^Salvia/ }).check({ force: true });
    await page.getByRole("button", { name: /Apply for everyone/ }).click();
    await expect(page.locator('[data-style-card="salvia"]')).toContainText("Chosen");
    await expect(page.locator("[data-own-style]")).toHaveCount(0);
    expect((await page.context().cookies()).some((c) => c.name === "okf-style")).toBe(false);
    await page.goto("/bundles/lamp-manual");
    await expect(page.locator("html")).toHaveAttribute("data-style", "salvia");
    await expect(page.locator("[data-bundle-home].bundle-salvia")).toBeVisible();
    await page.request.put("/api/style", { data: { id: before } });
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
    await page.goto(`${READ}/guide/setup`);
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

  test("an admin features, replaces and clears a bundle across layouts", async ({
    page,
    browser,
  }) => {
    const guest = await browser.newPage({ storageState: "e2e/welcome-seen.json" });
    const banner = page.locator(".panorama");
    const apply = page.locator("#featured button");
    await page.goto("/bundles/garden-guide");
    const feature = page.getByRole("button", { name: "Feature on home page" });
    await feature.click();
    const unfeature = page.getByRole("button", { name: "Remove from home page" });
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
    // The banner shows no picture, in no layout.
    await expect(banner.locator("img")).toHaveCount(0);
    // The banner has no bookmark: a reader uses the bookmarks of the browser.
    await expect(banner.getByRole("button")).toHaveCount(0);
    await guest.goto("/");
    await expect(guest.locator(".panorama button")).toHaveCount(0);
    await guest.locator(".panorama a").first().click();
    await expect(guest).toHaveURL(/bundles\/garden-guide$/);
    await expect(guest.getByRole("button", { name: "Feature on home page" })).toHaveCount(0);
    await guest.close();
    await page.request.put("/api/style", { data: { id: "prism" } });
    await page.goto("/settings?feature=lamp-manual");
    await expect(page.locator("#featured strong")).toHaveText("Garden Guide");
    await apply.click();
    await expect(banner.getByRole("heading")).toHaveText("Lamp Manual");
    await accessible(page);
    await page.setViewportSize({ width: 320, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.goto("/settings");
    await page.locator("#featured select").selectOption("");
    await apply.click();
    await expect(page.locator(".library-prism")).toBeVisible();
    await expect(banner).toHaveCount(0);
  });
});
