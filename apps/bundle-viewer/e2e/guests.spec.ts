import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, GUEST, READ, accessible } from "./accounts";

/**
 * What the admin allows guests: reading the comments and choosing a layout.
 * A switch changes what every guest sees, so these tests run after the
 * others, one after another, and leave both for signed-in accounts only.
 */

test.describe.configure({ mode: "serial" });

const ACCESS = "/settings/viewer";

test("a guest and a user do not reach the access of guests", async ({ page, browser }) => {
  // The former address leads to the section of the common page.
  const former = await page.request.get("/settings/access", { maxRedirects: 0 });
  expect(former.status()).toBe(307);
  expect(former.headers().location).toBe(`${ACCESS}#guests`);
  await page.goto(ACCESS);
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  const user = await browser.newContext({ storageState: AS_USER });
  const other = await user.newPage();
  await other.goto(ACCESS);
  await expect(other).toHaveURL(/\/$/);
  await user.close();
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test.afterAll(async ({ browser }) => {
    // Back to the default, should a test stop halfway.
    const context = await browser.newContext({ storageState: AS_ADMIN });
    const page = await context.newPage();
    await page.goto(ACCESS);
    for (const option of ["readComments", "chooseStyle"]) {
      const item = page.locator(`[data-guest-option="${option}"]`);
      if ((await item.getAttribute("data-on")) === "1") {
        await item.getByRole("button").click();
        await expect(item).toHaveAttribute("data-on", "0");
      }
    }
    await context.close();
  });

  test("lets guests read the comments, and takes it back", async ({ page, browser }) => {
    const written = await page.request.post("/api/comments", {
      data: {
        bundle: "lamp-manual",
        route: "guide/setup",
        element: "",
        text: "A comment guests may read.",
      },
    });
    expect(written.status()).toBe(201);

    await page.goto("/settings");
    await page
      .getByRole("main")
      .getByRole("link", { name: /^Viewer Configuration/ })
      .click();
    await expect(page).toHaveURL(new RegExp(`${ACCESS}$`));
    await expect(page.locator("h1")).toHaveText("Viewer Configuration");
    await expect(page.locator("#guests h2")).toHaveText("Guests");
    const comments = page.locator('[data-guest-option="readComments"]');
    await expect(comments).toHaveAttribute("data-on", "0");
    await expect(page.locator('[data-guest-option][data-on="0"]')).toHaveCount(2);
    await accessible(page);
    await comments.getByRole("button", { name: "Allow guests: Read comments" }).click();
    await expect(comments).toHaveAttribute("data-on", "1");

    const guest = await browser.newContext({ storageState: GUEST });
    const reader = await guest.newPage();
    await reader.goto("/comments");
    await expect(reader.locator("h1")).toHaveText("Comments");
    await expect(reader.locator("main")).toContainText("A comment guests may read.");
    await reader.goto(`${READ}/guide/setup`);
    await reader.getByRole("button", { name: "Comment mode" }).click();
    await reader
      .locator(".okf-comment-bar")
      .getByRole("button", { name: /^Comments on this page/ })
      .click();
    const dialog = reader.getByRole("dialog", { name: "Comments" });
    await expect(dialog).toContainText("A comment guests may read.");
    // A guest reads, but writes nothing.
    await expect(dialog.getByLabel("New comment")).toHaveCount(0);
    await expect(dialog).toContainText("Sign in to write a comment.");
    expect(
      (
        await reader.request.post("/api/comments", {
          data: { bundle: "lamp-manual", route: "guide/setup", element: "", text: "Me" },
        })
      ).status(),
    ).toBe(401);

    await comments
      .getByRole("button", { name: "Only signed-in accounts: Read comments" })
      .click();
    await expect(comments).toHaveAttribute("data-on", "0");
    expect((await reader.request.get("/api/comments")).status()).toBe(401);
    await guest.close();
  });

  test("lets guests choose a layout, and takes it back", async ({ page, browser }) => {
    await page.goto(ACCESS);
    const styles = page.locator('[data-guest-option="chooseStyle"]');
    await styles.getByRole("button", { name: "Allow guests: Choose a layout" }).click();
    await expect(styles).toHaveAttribute("data-on", "1");

    // One variant is shipped; the admin adds one to choose.
    const night = { name: "Night", base: "okf", values: { footer: "Read at night." } };
    expect((await page.request.put("/api/styles/night", { data: night })).status()).toBe(200);
    const guest = await browser.newContext({ storageState: GUEST });
    const reader = await guest.newPage();
    await reader.goto("/");
    const menu = reader.getByRole("navigation", { name: "Main menu" });
    await menu.getByRole("button", { name: "Explore" }).click();
    await menu.getByRole("link", { name: "Layout" }).click();
    await expect(reader).toHaveURL(/\/layout$/);
    await reader.locator('[data-style-card="night"] label').click();
    await reader.getByRole("button", { name: /^Use for me/ }).click();
    await expect(reader.getByRole("status").first()).toContainText("Your choice");
    await reader.goto("/about");
    await expect(reader.locator("html")).toHaveAttribute("data-style-custom", "night");

    // Taken back, the cookie the guest keeps no longer applies.
    await styles
      .getByRole("button", { name: "Only signed-in accounts: Choose a layout" })
      .click();
    await expect(styles).toHaveAttribute("data-on", "0");
    await reader.goto("/about");
    await expect(reader.locator("html")).not.toHaveAttribute("data-style-custom", "night");
    await guest.close();
    expect((await page.request.delete("/api/styles/night")).status()).toBe(200);
  });
});
