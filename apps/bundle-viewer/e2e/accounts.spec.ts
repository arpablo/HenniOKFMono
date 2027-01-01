import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { Client as LegacyClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport as LegacyTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import Database from "better-sqlite3";
import {
  ACCOUNTS,
  AS_ADMIN,
  AS_AGENT,
  AS_USER,
  GUEST,
  PASSWORD,
  READ,
  accessible,
  agentKey,
  hydrated,
  signIn,
} from "./accounts";

/** Signing in, the roles, the comment mode and MCP, on the accounts of `accounts.setup.ts`. */

test.describe("as a guest", () => {
  test("reading needs no account; the page to sign in is accessible", async ({ page }) => {
    await page.goto(`${READ}/guide/setup`);
    // Without an account there is no comment mode.
    await expect(page.getByRole("button", { name: "Comment mode" })).toHaveCount(0);
    await page.getByRole("link", { name: "Sign in" }).first().click();
    await expect(page).toHaveURL(/\/sign-in/);
    await accessible(page);
  });

  test("a wrong password is refused", async ({ page }) => {
    await page.goto("/sign-in");
    const form = page.getByRole("form", { name: "Sign in" });
    await hydrated(form);
    await form.getByLabel("Username").fill(ACCOUNTS.admin.username);
    await form.getByLabel("Password").fill("not-the-password");
    await form.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(form.getByRole("alert")).toHaveText("Username or password is wrong.");
  });

  test("sees no comments and chooses no layout while the admin allows it to accounts only", async ({
    page,
  }) => {
    expect((await page.request.get("/api/comments")).status()).toBe(401);
    expect(
      (await page.request.put("/api/style/personal", { data: { id: "okf" } })).status(),
    ).toBe(401);
    await page.goto("/");
    const menu = page.getByRole("navigation", { name: "Main menu" });
    await expect(menu.getByRole("link", { name: "Comments" })).toHaveCount(0);
    await expect(menu.getByRole("link", { name: "Layout" })).toHaveCount(0);
    for (const address of ["/comments", "/layout"]) {
      await page.goto(address);
      await expect(page).toHaveURL(/\/sign-in\?next=/);
    }
  });

  test("the pages of accounts send a guest to sign in", async ({ page }) => {
    for (const address of ["/users", "/account", "/status", "/comments"]) {
      await page.goto(address);
      await expect(page).toHaveURL(
        new RegExp(`/sign-in\\?next=${encodeURIComponent(address)}`),
      );
    }
  });

  test("signing in returns to where the reader came from", async ({ page }) => {
    await signIn(
      page,
      ACCOUNTS.user.username,
      `/sign-in?next=${encodeURIComponent(`${READ}/guide/care`)}`,
    );
    await expect(page).toHaveURL(new RegExp(`${READ}/guide/care$`));
  });
});

test("adds a passkey, and asks to sign in anew when the sign-in is older than a day", async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Only Chromium has a virtual authenticator.");
  const context = await browser.newContext();
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
    },
  });
  await signIn(page, ACCOUNTS.agent.username);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/account");
  const label = page.getByLabel("Label, such as “MacBook”");
  await label.fill("Test device");
  await page.getByRole("button", { name: "Add passkey" }).click();
  await expect(page.getByRole("button", { name: "Remove: Test device" })).toBeVisible();

  // Better Auth adds a passkey only within a day of signing in.
  const db = new Database(path.join(".data-e2e", "users", "users.sqlite"));
  db.prepare(
    "UPDATE session SET createdAt = ? WHERE userId = (SELECT id FROM user WHERE username = ?)",
  ).run(new Date(Date.now() - 2 * 86_400_000).toISOString(), ACCOUNTS.agent.username);
  db.close();
  await label.fill("Second device");
  await page.getByRole("button", { name: "Add passkey" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    "To add a passkey, sign in anew: your sign-in on this device is older than a day.",
  );
  await page.getByRole("button", { name: "Sign in again" }).click();
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);
  await context.close();
});

test.describe("as a user", () => {
  test.use({ storageState: AS_USER });

  test("comments on a place and on the page in the comment mode; text stays text", async ({
    page,
  }) => {
    await page.goto(`${READ}/guide/care`);
    const bubble = page.getByRole("button", { name: "Comment mode" });
    await bubble.click();
    await expect(bubble).toHaveAttribute("aria-pressed", "true");
    const bar = page.locator(".okf-comment-bar");
    await expect(bar).toContainText("Comment mode: choose a paragraph");

    const place = page.locator("[data-comment-body] p").first();
    await place.click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    await expect(dialog).toContainText("No comment here yet.");
    await dialog.getByLabel("New comment").fill("The shade is <b>loose</b>.\nSecond line.");
    await page.keyboard.press("Escape");
    await bar.getByRole("button", { name: "Comments on this page" }).click();
    await expect(dialog.getByLabel("New comment")).toHaveValue("");
    await dialog.getByLabel("New comment").fill("Separate page draft");
    await dialog.getByRole("button", { name: "Discard draft" }).click();
    await expect(dialog.getByLabel("New comment")).toHaveValue("");
    await page.keyboard.press("Escape");
    await place.click();
    await expect(dialog.getByLabel("New comment")).toHaveValue(
      "The shade is <b>loose</b>.\nSecond line.",
    );
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await expect(dialog.getByRole("status")).toHaveText("The comment is saved.");
    const comment = dialog.locator(".okf-comment").filter({ hasText: "loose" });
    await expect(comment.locator(".okf-comment__body")).toHaveText(
      "The shade is <b>loose</b>.\nSecond line.",
    );
    await accessible(page);

    // A reply stands in the history; archiving is for the admin.
    await comment.getByRole("button", { name: "Reply" }).click();
    await comment.getByLabel("Your reply").fill("And the cable.");
    await page.keyboard.press("Escape");
    await place.click();
    await expect(dialog.getByLabel("New comment")).toHaveValue("");
    await comment.getByRole("button", { name: "Resume reply" }).click();
    await expect(comment.getByLabel("Your reply")).toHaveValue("And the cable.");
    await comment.getByRole("button", { name: "Send reply" }).click();
    await expect(comment.locator(".okf-comment__reply")).toContainText("And the cable.");
    await expect(comment.getByRole("button", { name: "Archive" })).toHaveCount(0);
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await expect(place).toHaveAttribute("data-comments", "1");

    // The page as a whole, behind the button of the bar.
    await bar.getByRole("button", { name: "Comments on this page" }).click();
    await expect(dialog).toContainText("The page as a whole");
    await dialog.getByLabel("New comment").fill("A picture of the shade would help.");
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await expect(dialog.locator(".okf-comment")).toHaveCount(1);
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await expect(bar.getByRole("button", { name: "Comments on this page (1)" })).toBeVisible();

    // The mode is remembered, and ended in the bar.
    await page.reload();
    await expect(bar).toBeVisible();
    await bar.getByRole("button", { name: "End" }).click();
    await expect(bar).toHaveCount(0);
    await expect(place).not.toHaveAttribute("data-comments", /./);
  });

  test("the button in the head comments on the page as a whole without the mode", async ({
    page,
  }) => {
    await page.goto(`${READ}/guide`);
    const button = page.getByRole("button", { name: "Comment on the whole page" });
    await button.click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    await expect(dialog).toContainText("The page as a whole");
    await dialog.getByLabel("New comment").fill("Rewrite this, a customer will not follow it.");
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await expect(dialog.getByRole("status")).toHaveText("The comment is saved.");
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await expect(button).toHaveAccessibleName("Comment on the whole page (1)");
    await expect(button).toHaveText("Comment (1)");
    await page.getByRole("button", { name: "Page details" }).click();
    const inspector = page.locator("aside[data-page-panel]");
    await inspector.getByRole("button", { name: "Comments (1)" }).click();
    await expect(inspector.locator(".okf-comment")).toContainText("Rewrite this");
    await page.keyboard.press("Escape");
    await expect(inspector.getByRole("tab", { name: "Overview" })).toBeVisible();
    // The comment mode stays off.
    await expect(page.locator(".okf-comment-bar")).toHaveCount(0);
  });

  test("a speech bubble at the place opens its thread in the panel of the page", async ({
    page,
  }) => {
    await page.goto(`${READ}/old-setup`);
    await page.getByRole("button", { name: "Comment mode" }).click();
    const place = page.locator("[data-comment-body] p").first();
    await place.click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    await dialog.getByLabel("New comment").fill("Is this the newest manual?");
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await expect(dialog.getByRole("status")).toHaveText("The comment is saved.");
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await page.locator(".okf-comment-bar").getByRole("button", { name: "End" }).click();

    // Outside the mode the bubble stays beside its place.
    const speech = page.getByRole("button", { name: "1 open comment here, show it" });
    await expect(speech).toBeVisible();
    const at = await place.boundingBox();
    const box = await speech.boundingBox();
    expect(Math.abs(box!.y - at!.y)).toBeLessThan(24);
    await speech.click();
    const panel = page.getByRole("dialog", { name: "Comments" });
    await expect(panel.locator(".okf-comment")).toContainText("Is this the newest manual?");
    await expect(speech).toHaveAttribute("aria-expanded", "true");
    await accessible(page);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(speech).toBeFocused();

    // A pinned graph gives way to the thread for a while and comes back.
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.getByRole("button", { name: "Page details" }).click();
    await page.getByRole("button", { name: "Pin" }).click();
    const column = page.locator('[data-page-panel-mode="pinned"] aside');
    await column.getByRole("tab", { name: "Connections" }).click();
    await speech.click();
    await expect(column.getByRole("tab", { name: "Connections" })).toBeHidden();
    await expect(column.locator(".okf-comment")).toContainText("Is this the newest manual?");
    await column.getByRole("button", { name: "Back" }).click();
    await expect(column.getByRole("tab", { name: "Connections" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await column.getByRole("button", { name: "Unpin" }).click();
  });

  test("comments on the root page of a bundle, whose route is empty", async ({ page }) => {
    await page.goto(READ);
    await page.getByRole("button", { name: "Comment mode" }).click();
    const bar = page.locator(".okf-comment-bar");
    await bar.getByRole("button", { name: "Comments on this page" }).click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    await dialog.getByLabel("New comment").fill("On the start page.");
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await expect(dialog.getByRole("status")).toHaveText("The comment is saved.");
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await page.reload();
    await expect(bar.getByRole("button", { name: "Comments on this page (1)" })).toBeVisible();
    await bar.getByRole("button", { name: "End" }).click();
  });

  test("lists the own comments and opens one at its place", async ({ page }) => {
    const answer = await page.request.post("/api/comments", {
      data: {
        bundle: "lamp-manual",
        route: "guide/setup",
        element: "",
        text: "Listed for the user.",
      },
    });
    expect(answer.status()).toBe(201);
    const { id } = (await answer.json()) as { id: number };
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Main menu" })
      .getByRole("link", { name: "Comments" })
      .click();
    await expect(page).toHaveURL(/\/comments$/);
    await expect(page.locator("h1")).toHaveText("Comments");
    const item = page.locator(`[data-comment="${id}"]`);
    await expect(item).toContainText("Listed for the user.");
    await expect(item).toContainText("The page as a whole");
    await expect(item.getByRole("button", { name: "Archive" })).toHaveCount(0);
    // A user sees every comment and filters by author too.
    const choice = page.getByRole("form", { name: "Filter by bundle and author" });
    await expect(choice.getByLabel("Author")).toHaveCount(1);
    await choice.getByLabel("Bundle").selectOption("lamp-manual");
    await choice.getByRole("button", { name: "Filter" }).click();
    await expect(page).toHaveURL(/bundle=lamp-manual/);
    await expect(item).toBeVisible();
    await accessible(page);
    await item.getByRole("link", { name: "Open at its place" }).click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    await expect(dialog.locator(`[data-comment="${id}"]`)).toContainText(
      "Listed for the user.",
    );
    await expect(page).not.toHaveURL(/comment=/);
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await page.locator(".okf-comment-bar").getByRole("button", { name: "End" }).click();
  });

  test("reads the comment of another without answering it", async ({ page, browser }) => {
    // Written by the agent, so that the list of the admin's comments elsewhere stays as it is.
    const agent = await browser.newContext({ storageState: AS_AGENT });
    const written = await agent.request.post("/api/comments", {
      data: {
        bundle: "lamp-manual",
        route: "guide/care",
        element: "",
        text: "Written by the agent for every reader.",
      },
    });
    expect(written.status()).toBe(201);
    const { id } = (await written.json()) as { id: number };
    await agent.close();
    await page.goto(`/comments?state=open`);
    const item = page.locator(`[data-comment="${id}"]`);
    await expect(item).toContainText("Written by the agent for every reader.");
    await expect(item).toContainText(ACCOUNTS.agent.name);
    await item.getByRole("link", { name: "Open at its place" }).click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    const seen = dialog.locator(`[data-comment="${id}"]`);
    await expect(seen).toContainText("Written by the agent for every reader.");
    // Only the author and a reviewer answer; the user writes a comment of his own.
    await expect(seen.getByRole("button", { name: "Reply" })).toHaveCount(0);
    await expect(dialog.getByLabel("New comment")).toBeVisible();
    const reply = await page.request.patch(`/api/comments/${id}`, { data: { text: "Me?" } });
    expect(reply.status()).toBe(403);
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await page.locator(".okf-comment-bar").getByRole("button", { name: "End" }).click();
  });

  test("chooses a layout for itself, which others do not see", async ({ page, browser }) => {
    // Six variants are shipped; the admin adds one to choose.
    const admin = await browser.newContext({ storageState: AS_ADMIN });
    const night = { name: "Night", base: "okf", values: { footer: "Read at night." } };
    expect((await admin.request.put("/api/styles/night", { data: night })).status()).toBe(200);
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Main menu" })
      .getByRole("button", { name: "Explore" })
      .click();
    await page
      .getByRole("navigation", { name: "Main menu" })
      .getByRole("link", { name: "Layout" })
      .click();
    await expect(page).toHaveURL(/\/layout$/);
    await expect(page.locator("h1")).toHaveText("Layout");
    await expect(page.locator("[data-style-card]")).toHaveCount(7);
    await page.locator('[data-style-card="night"] label').click();
    await page.getByRole("button", { name: /^Use for me/ }).click();
    await expect(page.getByRole("status").first()).toContainText("Your choice");
    await accessible(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-style-custom", "night");
    // A guest still sees the layout for everyone.
    const guest = await browser.newContext({ storageState: GUEST });
    const other = await guest.newPage();
    await other.goto("/about");
    await expect(other.locator("html")).not.toHaveAttribute("data-style-custom", "night");
    await guest.close();
    // Back to the layout for everyone.
    await page.goto("/layout");
    await page.getByRole("button", { name: /^As for everyone/ }).click();
    await expect(page.getByRole("status").first()).toContainText("For everyone");
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-style-custom", "night");
    expect((await admin.request.delete("/api/styles/night")).status()).toBe(200);
    await admin.close();
  });

  test("has an own account but no user management", async ({ page }) => {
    await page.goto("/account");
    await expect(page.locator("h1")).toHaveText("Account");
    await expect(page.locator("main")).toContainText(ACCOUNTS.user.name);
    await accessible(page);
    for (const address of ["/users", "/status"]) {
      await page.goto(address);
      await expect(page).toHaveURL(/\/$/);
    }
  });

  test("changes the own password only when the new one is entered twice alike", async ({
    page,
  }) => {
    await page.goto("/account");
    const form = page.getByRole("form", { name: "Change password" });
    await hydrated(form);
    await form.getByLabel("Current password").fill(PASSWORD);
    await form.getByLabel("New password").fill(`${PASSWORD}-new`);
    await form.getByLabel("Repeat the password").fill(`${PASSWORD}-typo`);
    // One button shows all three while they are typed.
    await form.getByRole("button", { name: "Show password" }).click();
    for (const label of ["Current password", "New password", "Repeat the password"]) {
      await expect(form.getByLabel(label)).toHaveAttribute("type", "text");
    }
    await form.getByRole("button", { name: "Hide password" }).click();
    await expect(form.getByLabel("Repeat the password")).toHaveAttribute("type", "password");
    await form.getByRole("button", { name: "Change password" }).click();
    await expect(form.getByRole("alert")).toHaveText("The two passwords differ.");
    // Nothing was changed: the old password still signs in.
    await form.getByLabel("Repeat the password").fill(`${PASSWORD}-new`);
    await form.getByLabel("Current password").fill("not-the-password");
    await form.getByRole("button", { name: "Change password" }).click();
    await expect(form.getByRole("alert")).toHaveText("The current password is wrong.");
  });
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("sees the comment of another, answers and archives it", async ({ page, browser }) => {
    const other = await browser.newContext({ storageState: AS_USER });
    const reader = await other.newPage();
    await reader.goto(`${READ}/guide/setup`);
    await reader.getByRole("button", { name: "Comment mode" }).click();
    await reader.locator("[data-comment-body] p").first().click();
    const mine = reader.getByRole("dialog", { name: "Comments" });
    await mine.getByLabel("New comment").fill("Archive me, admin.");
    await mine.getByRole("button", { name: "Save comment" }).click();
    await expect(mine.getByRole("status")).toHaveText("The comment is saved.");
    await other.close();

    await page.goto(`${READ}/guide/setup`);
    await page.getByRole("button", { name: "Comment mode" }).click();
    const place = page.locator("[data-comment-body] p").first();
    await expect(place).toHaveAttribute("data-comments", "1");
    await place.click();
    const dialog = page.getByRole("dialog", { name: "Comments" });
    const seen = dialog.locator(".okf-comment").filter({ hasText: "Archive me" });
    await expect(seen).toContainText(ACCOUNTS.user.name);
    await seen.getByRole("button", { name: "Reply" }).click();
    await seen.getByLabel("Your reply").fill("Done.");
    await seen.getByRole("button", { name: "Send reply" }).click();
    await expect(seen.locator(".okf-comment__reply")).toContainText(ACCOUNTS.admin.name);
    await seen.getByRole("button", { name: "Archive" }).click();
    await expect(seen).toHaveCount(0);
    await dialog.getByLabel("Show archived (1)").check();
    await expect(seen).toContainText("Archived");
    await accessible(page);
    await seen.getByRole("button", { name: "Reopen" }).click();
    await expect(seen).toContainText("Open");
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await page.locator(".okf-comment-bar").getByRole("button", { name: "End" }).click();
  });

  test("lists every comment, archives one and finds it among the archived", async ({
    page,
    browser,
  }) => {
    const other = await browser.newContext({ storageState: AS_USER });
    const answer = await other.request.post("/api/comments", {
      data: { bundle: "lamp-manual", route: "guide/care", text: "For the list of the admin." },
    });
    const { id } = (await answer.json()) as { id: number };
    await other.close();

    await page.goto("/comments");
    const item = page.locator(`[data-comment="${id}"]`);
    await expect(item).toContainText(ACCOUNTS.user.name);
    const choice = page.getByRole("form", { name: "Filter by bundle and author" });
    await choice.getByLabel("Author").selectOption({ label: ACCOUNTS.user.name });
    await choice.getByLabel("Bundle").selectOption("lamp-manual");
    await choice.getByRole("button", { name: "Filter" }).click();
    await expect(page).toHaveURL(/author=.*bundle=|bundle=.*author=/);
    await expect(item).toBeVisible();
    await expect(
      page.locator("[data-comment]").filter({ hasNotText: ACCOUNTS.user.name }),
    ).toHaveCount(0);
    await accessible(page);
    await page.getByRole("link", { name: "Reset filter" }).click();
    await expect(page).toHaveURL(/\/comments$/);
    await item.getByRole("button", { name: "Archive" }).click();
    await expect(item).toHaveCount(0);
    await page.getByRole("link", { name: "Archived", exact: true }).click();
    await expect(page).toHaveURL(/state=archived/);
    await expect(item).toContainText("Archived");
    await item.getByRole("button", { name: "Reopen" }).click();
    await expect(item).toHaveCount(0);
    await page.getByRole("link", { name: "All", exact: true }).click();
    await expect(item).toContainText("Open");
  });

  test("pages through the list of all comments, keeping the filter", async ({ page }) => {
    for (let n = 1; n <= 21; n++) {
      const answer = await page.request.post("/api/comments", {
        data: { bundle: "lamp-manual", route: "guide/setup", text: `Paged ${n}` },
      });
      expect(answer.status()).toBe(201);
    }
    await page.goto("/comments");
    const choice = page.getByRole("form", { name: "Filter by bundle and author" });
    await choice.getByLabel("Author").selectOption({ label: ACCOUNTS.admin.name });
    await choice.getByRole("button", { name: "Filter" }).click();
    const paging = page.getByRole("navigation", { name: "Pages of the comments" });
    await expect(paging).toContainText("Page 1 of 2");
    await expect(page.locator("[data-comment]")).toHaveCount(20);
    await expect(page.getByText("21 comments")).toBeVisible();
    await accessible(page);
    await paging.getByRole("link", { name: "Next" }).click();
    await expect(page).toHaveURL(/author=.*page=2/);
    await expect(page.locator("[data-comment]")).toHaveCount(1);
    await expect(page.locator("[data-comment]")).toContainText("Paged 1");
    await page
      .getByRole("navigation", { name: "Pages of the comments" })
      .getByRole("link", { name: "Previous" })
      .click();
    await expect(page.locator("[data-comment]")).toHaveCount(20);
  });

  test("finds the settings in five areas under what needs attention", async ({ page }) => {
    // The backup writes its note into the data directory of the instance.
    const note = path.join(import.meta.dirname, "..", ".data-e2e", "backup-state.json");
    const now = new Date().toISOString();
    const error = "nothing to back up";
    fs.writeFileSync(
      note,
      JSON.stringify({ at: now, ok: false, error, lastSuccess: null, everyHours: 24 }),
    );
    try {
      await page.goto("/settings");
      await expect(page.locator("main h2")).toHaveText([
        "Needs attention",
        "Library",
        "People and access",
        "Appearance",
        "Viewer",
        "System",
      ]);
      await expect(page.locator("[data-settings-tile]")).toHaveCount(11);
      await expect(
        page.locator('#library [data-settings-tile][href="/settings/vocabulary"]'),
      ).toBeVisible();
      await expect(
        page.locator('#library [data-settings-tile][href="/settings/rules"]'),
      ).toBeVisible();
      await expect(page.locator("#library #featured")).toBeVisible();
      // The library of the tests names a folder with a bad identifier.
      await expect(page.locator('[data-attention-entry="library"]')).toBeVisible();
      const backup = page.locator('[data-attention-entry="backup"]');
      await expect(backup).toContainText(error);
      await accessible(page);
      await backup.getByRole("link", { name: "The last backup failed" }).click();
      await expect(page).toHaveURL(/\/status#backup$/);
      await expect(page.locator("main, section").first()).toContainText(error);
      fs.writeFileSync(
        note,
        JSON.stringify({ at: now, ok: true, error: null, lastSuccess: now, everyHours: 24 }),
      );
      await page.goto("/settings");
      await expect(page.locator("[data-attention]")).toContainText("Last backup:");
      await expect(backup).toHaveCount(0);
    } finally {
      fs.rmSync(note, { force: true });
    }
  });

  test("sees the status of the instance and reads the sources now", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await accessible(page);
    await page
      .locator("#content")
      .getByRole("link", { name: /^Status/ })
      .click();
    await expect(page).toHaveURL(/\/status$/);
    await expect(page.locator("h1")).toHaveText("Status");
    for (const heading of ["Reading", "Sources", "Findings", "Configuration", "Version"]) {
      await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
    }
    // These tests run without a model, and the page says so.
    await expect(page.getByRole("heading", { name: "Semantic search (RAG)" })).toBeVisible();
    await expect(page.locator('[data-semantic-state="off"]')).toContainText(
      "OKF_EMBEDDING_MODEL is not set",
    );
    // The version leads to its release; the build is three commits ahead of it.
    await expect(page.getByRole("link", { name: "0.2.0", exact: true })).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/.+\/releases\/tag\/v0\.2\.0$/,
    );
    await expect(page.locator("dl").last()).toContainText("Commits since this release: 3");
    await expect(page.locator("body")).not.toContainText("only-for-the-browser-tests");
    // The findings of a bundle are named and linked, not listed.
    await expect(
      page.locator(".okf-finding-summary").getByRole("link", { name: "Faulty OKF bundle" }),
    ).toHaveAttribute("href", "/bundles/faulty-okf/findings");
    await expect(page.locator(".okf-finding")).toHaveCount(0);
    await accessible(page);
    await page.getByRole("button", { name: "Read now" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Read;" })).toHaveText(
      "Read; the index was built anew.",
    );
  });

  test("reads the sources now from About and from Sources too", async ({ page }) => {
    for (const address of ["/about", "/settings/sources"]) {
      await page.goto(address);
      await page.getByRole("button", { name: "Read now" }).click();
      await expect(page.getByRole("status").filter({ hasText: "Read;" })).toHaveText(
        "Read; the index was built anew.",
      );
    }
  });

  test("the last admin can be neither banned nor demoted", async ({ page }) => {
    await page.goto("/users");
    const self = page.locator(`[data-user="${ACCOUNTS.admin.username}"]`);
    await expect(self.getByRole("combobox")).toBeHidden();
    await self.locator("summary").click();
    await self.getByRole("combobox").selectOption("user");
    await self.getByRole("button", { name: /^Set role/ }).click();
    await expect(self.getByRole("alert")).toHaveText(
      "The last admin account cannot be deleted, banned or demoted.",
    );
  });

  test("sets the password of an account only when it is entered twice alike", async ({
    page,
  }) => {
    await page.goto("/users");
    const card = page.locator(`[data-user="${ACCOUNTS.user.username}"]`);
    await card.locator("summary").click();
    await card.getByLabel(`New password: ${ACCOUNTS.user.name}`).fill(PASSWORD);
    await card.getByLabel(`Repeat the password: ${ACCOUNTS.user.name}`).fill(`${PASSWORD}-x`);
    await card.getByRole("button", { name: `Set password: ${ACCOUNTS.user.name}` }).click();
    await expect(card.getByRole("alert")).toHaveText("The two passwords differ.");
    // React empties the form after its action: both fields anew.
    await card.getByLabel(`New password: ${ACCOUNTS.user.name}`).fill(PASSWORD);
    await card.getByLabel(`Repeat the password: ${ACCOUNTS.user.name}`).fill(PASSWORD);
    await card.getByRole("button", { name: `Set password: ${ACCOUNTS.user.name}` }).click();
    await expect(card.getByRole("status")).toHaveText("The password is set.");
  });

  test("shows a password while it is typed, and asks before it deletes an account", async ({
    page,
  }) => {
    await page.goto("/users");
    await page.getByRole("button", { name: "New account" }).click();
    const create = page.getByRole("form", { name: "New account" });
    await create.getByLabel("Name", { exact: true }).fill("Short Stay");
    await create.getByLabel("Username").fill("short.stay");
    const first = create.getByLabel("Initial password");
    await first.fill(PASSWORD);
    await create.getByLabel("Repeat the password").fill(PASSWORD);
    await expect(first).toHaveAttribute("type", "password");
    await create.getByRole("button", { name: "Show password" }).click();
    await expect(first).toHaveAttribute("type", "text");
    await expect(first).toHaveValue(PASSWORD);
    await create.getByRole("button", { name: "Hide password" }).click();
    await expect(first).toHaveAttribute("type", "password");
    await create.getByRole("button", { name: "Create" }).click();

    const row = page.locator('[data-user="short.stay"]');
    await row.locator("summary").click();
    const fresh = row.getByLabel("New password: Short Stay");
    await row.getByRole("button", { name: "Show password: Short Stay" }).click();
    await expect(fresh).toHaveAttribute("type", "text");
    await expect(row.getByLabel("Repeat the password: Short Stay")).toHaveAttribute(
      "type",
      "text",
    );

    // Declined, the account stays; accepted, it is gone.
    const remove = row.getByRole("button", { name: "Delete: Short Stay" });
    page.once("dialog", (dialog) => void dialog.dismiss());
    await remove.click();
    await page.reload();
    await expect(row).toHaveCount(1);
    await row.locator("summary").click();
    let question = "";
    page.once("dialog", (dialog) => {
      question = dialog.message();
      void dialog.accept();
    });
    await remove.click();
    await expect(row).toHaveCount(0);
    expect(question).toContain("Delete the account Short Stay?");
    await expect(page.locator("main").getByRole("status")).toHaveText(
      "The account is deleted.",
    );
  });
});

test.describe("an agent over MCP", () => {
  test("its key reads with the current protocol and with the client of SDK 1", async ({
    baseURL,
    browser,
  }) => {
    const endpoint = new URL("/mcp", baseURL);
    const key = agentKey();
    const client = new Client(
      { name: "e2e", version: "1" },
      { versionNegotiation: { mode: { pin: "2026-07-28" } } },
    );
    await client.connect(
      new StreamableHTTPClientTransport(endpoint, { authProvider: { token: async () => key } }),
    );
    const found = await client.callTool({ name: "search", arguments: { query: "shade" } });
    expect(JSON.stringify(found.structuredContent)).toContain("guide/setup");
    // The comment tools act as the agent's account.
    const hit = (found.structuredContent as { hits: { bundle: string; route: string }[] })
      .hits[0];
    const written = await client.callTool({
      name: "comment_on_page",
      arguments: { bundle: hit.bundle, route: hit.route, text: "Written over MCP." },
    });
    expect(written.isError).toBeFalsy();
    const listed = await client.callTool({
      name: "list_comments",
      arguments: { bundle: hit.bundle, route: hit.route },
    });
    expect(JSON.stringify(listed.structuredContent)).toContain("Written over MCP.");
    // With a section the comment stands at its heading for the people who read the page.
    const place = await client.callTool({
      name: "comment_on_page",
      arguments: {
        bundle: "lamp-manual",
        route: "guide/setup",
        section: "steps",
        text: "Which tool does step two need?",
      },
    });
    expect(place.isError).toBeFalsy();
    await client.close();
    const context = await browser.newContext({ storageState: AS_ADMIN });
    const page = await context.newPage();
    const { url } = (place.structuredContent as { comment: { url: string } }).comment;
    expect(new URL(url).hash).toBe("#steps");
    await page.goto(`${READ}/guide/setup`);
    await page.getByRole("button", { name: "Comment mode" }).click();
    const heading = page.locator("[data-comment-body] #steps");
    await expect(heading).toHaveAttribute("data-comments", "1");
    await heading.click();
    await expect(page.getByRole("dialog", { name: "Comments" })).toContainText(
      "Which tool does step two need?",
    );
    await context.close();

    const old = new LegacyClient({ name: "old", version: "1" });
    await old.connect(
      new LegacyTransport(endpoint, {
        requestInit: { headers: { authorization: `Bearer ${key}` } },
      }),
    );
    const { tools } = await old.listTools();
    expect(tools.some((t) => t.name === "read_page")).toBe(true);
    await old.close();
  });

  test("without a key 401, a session is not enough, GET 405", async ({ baseURL, browser }) => {
    const endpoint = new URL("/mcp", baseURL);
    const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} });
    const headers = { "content-type": "application/json", accept: "application/json" };
    expect((await fetch(endpoint, { method: "POST", headers, body })).status).toBe(401);
    expect((await fetch(endpoint)).status).toBe(405);
    // The browser of the signed-in agent sends its cookie, not a key.
    const context = await browser.newContext({ storageState: AS_AGENT });
    const response = await context.request.post(endpoint.href, { headers, data: body });
    expect(response.status()).toBe(401);
    await context.close();
  });
});

test("the sign-in shows the picture of the layout, and fits a phone", async ({ browser }) => {
  const context = await browser.newContext({ storageState: GUEST });
  const page = await context.newPage();
  const pictures = new Set<string>();
  for (const style of ["okf", "playful", "hippo", "cortex", "cookbook", "terracotta"]) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/sign-in");
    await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
    const shown = page.locator(".auth-stage > img:visible");
    await expect(shown).toHaveCount(1);
    await expect(shown).toHaveAttribute("src", /\/sign-in\.[^/]+\.webp$/);
    // The picture follows the layout only once the page is hydrated.
    await expect.poll(async () => pictures.has((await shown.getAttribute("src"))!)).toBe(false);
    pictures.add((await shown.getAttribute("src"))!);
    await expect
      .poll(() => shown.evaluate((e) => (e as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    await accessible(page);
    // The picture fills the stage behind the card, also in a window as high as wide.
    for (const size of [
      { width: 1280, height: 800 },
      { width: 1221, height: 1112 },
      { width: 768, height: 1024 },
    ]) {
      await page.setViewportSize(size);
      const [stage, image, card] = await page.evaluate(() =>
        [".auth-stage", ".auth-stage > img", ".auth-stage main"].map((s) => {
          const all = [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect());
          const box = all.find((b) => b.width > 0)!;
          return { width: box.width, height: box.height, bottom: box.bottom };
        }),
      );
      expect(image!.width).toBe(stage!.width);
      expect(Math.abs(image!.height - stage!.height)).toBeLessThan(1);
      expect(card!.bottom).toBeLessThan(image!.bottom);
    }
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  expect(pictures.size).toBe(6);
  await context.close();
});
