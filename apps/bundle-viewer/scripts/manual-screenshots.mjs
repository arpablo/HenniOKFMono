/**
 * Takes the screenshots of the documentation in `manuals/`: starts the bundle
 * viewer on the library of the examples with a fresh data directory, creates
 * the first admin, a user and an agent, leaves a comment and a rating, and
 * photographs the pages, in English, at a width of 1280 pixels. Each picture
 * goes into `images/` of `okf-viewer-documentation`, and into those of the
 * articles `introducing-okf-viewer` when they hold a picture of that name.
 *
 *   npm run screenshots --workspace=apps/bundle-viewer
 *
 * Needs Playwright with its Chromium (`PLAYWRIGHT_BROWSERS_PATH` in a cloud
 * container) and a free port 3393. The data directory is removed afterwards.
 */

/* global console, document, fetch, NodeFilter, process, setTimeout, window */

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(APP, "../..");
const PORT = 3393;
const BASE = `http://localhost:${PORT}`;
const DOCS = path.join(ROOT, "manuals/okf-viewer-documentation/images");
/** The articles take a picture of the documentation when they already hold one of that name. */
const ARTICLE = path.join(ROOT, "manuals/introducing-okf-viewer/images");
const TOKEN = crypto.randomBytes(24).toString("hex");
const PASSWORD = crypto.randomBytes(12).toString("hex");
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), "okf-screenshots-"));

const READ = "/bundles/fina-s1/read";

/** Starts the viewer and waits until it answers. */
async function start() {
  const server = spawn("npx", ["next", "dev", "-p", String(PORT)], {
    cwd: APP,
    env: {
      ...process.env,
      OKF_DATA: DATA,
      OKF_LIBRARY: path.join(ROOT, "examples/library.json"),
      OKF_SETUP_TOKEN: TOKEN,
      OKF_URL: BASE,
    },
    stdio: "ignore",
    detached: true,
  });
  for (let i = 0; i < 240; i++) {
    try {
      const answer = await fetch(`${BASE}/`);
      if (answer.ok) return server;
    } catch {
      // not yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("The viewer did not start.");
}

/** Saves a picture into the folders of the handbooks that name it. */
function save(name, buffer, ...folders) {
  for (const extra of [ARTICLE]) {
    if (!folders.includes(extra) && fs.existsSync(path.join(extra, `${name}.png`))) {
      folders.push(extra);
    }
  }
  for (const folder of new Set(folders)) {
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, `${name}.png`), buffer);
  }
  console.log(`${name}.png`);
}

/** A page, quiet: fonts loaded, no motion, the dev indicator hidden. */
async function open(page, address) {
  await page.goto(`${BASE}${address}`);
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({
    content: "nextjs-portal { display: none !important; } * { caret-color: transparent; }",
  });
  await page.evaluate(() => document.fonts.ready);
  // No path of this computer goes into a picture: placeholders instead.
  await page.evaluate(
    ([root, data]) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        n.textContent = n.textContent.split(data).join("/data").split(root).join("/srv/okf");
      }
    },
    [ROOT, DATA],
  );
}

const shot = async (page, name, folders, options = {}) =>
  save(name, await page.screenshot({ animations: "disabled", ...options }), ...folders);

const element = async (locator, name, folders) =>
  save(name, await locator.screenshot({ animations: "disabled" }), ...folders);

/** A picture that only the guide for publishers needs: a failure is reported, not fatal. */
async function optional(name, work) {
  try {
    await work();
  } catch (error) {
    console.log(`${name}: skipped (${String(error).split("\n")[0]})`);
  }
}

async function signIn(page, username) {
  await open(page, "/sign-in");
  const form = page.getByRole("form", { name: "Sign in" });
  await form.getByLabel("Username").fill(username);
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(`${BASE}/`);
}

async function main() {
  const server = await start();
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      locale: "en-US",
    });
    // A first visit is led to the welcome page once: the pictures show the start page.
    await context.addCookies([{ name: "okf-welcome", value: "seen", url: BASE }]);
    const page = await context.newPage();
    const both = [DOCS];

    // The first admin, in a context of its own, releases every bundle to
    // everyone: a new bundle is the admins' only.
    const setup = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      locale: "en-US",
    });
    await setup.addCookies([{ name: "okf-welcome", value: "seen", url: BASE }]);
    const admin = await setup.newPage();
    await open(admin, "/sign-in");
    const first = admin.getByRole("form", { name: "Create the first admin" });
    await first.getByLabel("Name", { exact: true }).fill("Anna Berg");
    await first.getByLabel("Username").fill("anna.berg");
    await shot(admin, "first-admin", both);
    await first.getByLabel("Setup token").fill(TOKEN);
    await first.locator('input[name="password"]').fill(PASSWORD);
    await first.locator('input[name="passwordRepeat"]').fill(PASSWORD);
    await first.getByRole("button", { name: "Create" }).click();
    await admin.locator("main").getByRole("status").waitFor();
    await signIn(admin, "anna.berg");
    await open(admin, "/settings/visibility");
    for (const level of await admin.locator('select[name^="level:"]').all()) {
      await level.selectOption("everyone");
    }
    await admin.getByRole("button", { name: "Save" }).click();
    await admin.locator("[data-visibility-saved]").waitFor();
    await setup.close();

    // Reading, as a guest.
    await open(page, "/");
    await shot(page, "start-page", both);
    await open(page, "/folders/documentation");
    await shot(page, "folder", both);
    await open(page, `${READ}/cleaning-and-care/descaling`);
    await shot(page, "reading-page", both);
    // A plain concept page for part 1 of the articles: contents, type, tags, text.
    await open(page, `${READ}/operation/espresso-basics`);
    await shot(page, "concept-page", [ARTICLE]);
    await open(page, `${READ}/cleaning-and-care/descaling`);
    const title = await page.locator("h1").first().boundingBox();
    await shot(page, "badges", both, {
      clip: { x: title.x - 24, y: title.y - 64, width: 800, height: 300 },
    });
    await page.getByRole("button", { name: "Page details" }).click();
    await page.getByRole("dialog", { name: "Page details" }).waitFor();
    await shot(page, "page-panel", [DOCS]);
    await page.keyboard.press("Escape");
    await open(page, "/bundles/okf-acme-retail/read/metrics/gross-margin-legacy");
    await shot(page, "deprecated-page", both);
    // Trust for the article: a reviewed page, then its provenance in the panel.
    await open(page, "/bundles/okf-acme-retail/read/metrics/gross-margin");
    const metric = await page.locator("h1").first().boundingBox();
    await shot(page, "trust-reviewed", [ARTICLE], {
      clip: { x: metric.x - 24, y: metric.y - 64, width: 800, height: 300 },
    });
    await page.getByRole("button", { name: /Human-reviewed, show the provenance/ }).click();
    await page.getByRole("dialog", { name: "Page details" }).waitFor();
    await page.waitForTimeout(500);
    await shot(page, "trust-provenance", [ARTICLE]);
    await page.keyboard.press("Escape");

    // Searching.
    await open(page, `${READ}/cleaning-and-care/descaling`);
    await page.getByRole("banner").getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("combobox", { name: "Search all bundles" }).fill("water");
    await page.getByRole("listbox", { name: "Suggestions" }).waitFor();
    await shot(page, "search-field", both);
    await page.keyboard.press("Escape");
    await open(page, "/search?q=margin");
    await shot(page, "search-results", [DOCS]);
    const scope = page.getByRole("group", { name: "Search in" });
    await scope.getByRole("button", { name: "Choose bundles" }).click();
    await element(page.locator("form[role=search]"), "search-scope", both);
    await scope.getByRole("checkbox", { name: "Documentation", exact: true }).check();
    await scope.getByRole("button", { name: "Done" }).click();
    await page.waitForURL(/folder=documentation/);
    await open(page, "/search?q=install&folder=documentation");
    await shot(page, "search-in-folder", [DOCS]);

    // Looking around.
    await open(page, "/graph?bundle=fina-s1");
    await page.waitForTimeout(2500);
    await shot(page, "graph", both);
    await open(page, "/bundles/fina-s1/read/cleaning-and-care/descaling?graph=page");
    await page.waitForTimeout(2500);
    await shot(page, "page-graph", [DOCS]);
    await open(page, "/tags");
    await shot(page, "tags", [DOCS]);
    await open(page, "/types");
    await shot(page, "types", [DOCS]);
    await open(page, "/about");
    await shot(page, "about", [DOCS]);

    // The extensions: hazards, a map, a concept with an id, the plugins.
    const SCP = "/bundles/fina-s1-scp/read";
    await open(page, `${SCP}/cleaning-and-care/descaling`);
    await shot(page, "hazards-on-page", both);
    await page.getByRole("button", { name: "Page details" }).click();
    await page.getByRole("dialog", { name: "Page details" }).waitFor();
    await page.getByRole("tab", { name: "Technical" }).click();
    await page.locator("#okf-page-panel-technical .okf-concept summary").click();
    await page.waitForTimeout(500);
    await shot(page, "concept-panel", [DOCS]);
    await page.keyboard.press("Escape");
    await open(page, `${SCP}/safety/hazards/irritation-from-descaler`);
    await shot(page, "hazard-page", [DOCS]);
    await open(page, "/bundles/fina-s1-scp/hazards");
    await shot(page, "hazards-of-bundle", [DOCS]);
    await open(page, `${READ}/operation/frothing-milk`);
    await page
      .locator("[data-okf-hazard]")
      .first()
      .evaluate((n) => n.scrollIntoView({ block: "center" }));
    await shot(page, "warning-block", [DOCS]);
    await open(page, `${SCP}/operation/making-espresso?map=first-espresso`);
    await shot(page, "map-contents", [DOCS]);
    await open(page, "/bundles/fina-s1-scp/reader/first-espresso");
    await page.getByRole("link", { name: "Download as e-book" }).waitFor();
    await shot(page, "map-ebook", [DOCS, ARTICLE]);
    await open(page, "/plugins");
    await shot(page, "plugins", [DOCS]);
    await optional("welcome", async () => {
      await open(page, "/welcome");
      await shot(page, "welcome", [DOCS]);
    });
    await optional("findings", async () => {
      await open(page, "/bundles/faulty-okf/findings");
      await shot(page, "findings", [DOCS]);
    });
    await optional("embed", async () => {
      await open(page, "/bundles/faulty-scp/read/embeds/deep-1");
      await page.locator(".okf-embed").first().waitFor();
      await shot(page, "embed-resolved", [DOCS]);
      await open(page, `${SCP}/operation/preheating-cups`);
      await page
        .locator("[data-okf-hazard]")
        .last()
        .evaluate((n) => n.scrollIntoView({ block: "center" }));
      await shot(page, "embed-hazard", [DOCS]);
    });

    // The pictures of the articles alone, in a wider window than the others.
    const wide = await browser.newContext({
      viewport: { width: 1600, height: 1000 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      locale: "en-US",
    });
    await wide.addCookies([{ name: "okf-welcome", value: "seen", url: BASE }]);
    const article = await wide.newPage();
    await open(article, "/bundles/fina-s1-scp");
    await shot(article, "bundle-start-page", [ARTICLE]);
    await article
      .getByRole("heading", { name: "Contents" })
      .evaluate((n) => window.scrollTo(0, n.getBoundingClientRect().top + window.scrollY - 65));
    await shot(article, "bundle-maps", [ARTICLE]);
    await open(article, `${SCP}/operation/making-espresso?map=first-espresso`);
    await shot(article, "map-reading", [ARTICLE]);
    await open(article, "/graph?bundle=fina-s1-scp");
    await article.waitForTimeout(2500);
    await article
      .locator("canvas")
      .first()
      .evaluate((n) => n.scrollIntoView({ block: "center" }));
    await shot(article, "graph-scp", [ARTICLE]);
    await wide.close();

    // The phone.
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const small = await phone.newPage();
    await open(small, `${READ}/cleaning-and-care/descaling`);
    await shot(small, "phone-page", both);
    await small.getByRole("button", { name: "Page details" }).click();
    await small.getByRole("dialog", { name: "Page details" }).waitFor();
    await shot(small, "phone-panel", [DOCS]);
    await phone.close();

    // The admin.
    await signIn(page, "anna.berg");

    // The settings of the admin.
    await open(page, "/settings");
    await shot(page, "settings", both);
    await open(page, "/users");
    for (const [name, username, role] of [
      ["Ben Lehmann", "ben", "user"],
      ["Research Assistant", "assistant", "agent"],
    ]) {
      await open(page, "/users");
      await page.getByRole("button", { name: "New account" }).click();
      const create = page.getByRole("form", { name: "New account" });
      await create.getByLabel("Name", { exact: true }).fill(name);
      await create.getByLabel("Username").fill(username);
      await create.getByLabel("Initial password").fill(PASSWORD);
      await create.getByLabel("Repeat the password").fill(PASSWORD);
      await create.getByLabel("Role").selectOption(role);
      await create.getByRole("button", { name: "Create" }).click();
      await page.locator(`[data-user="${username}"]`).waitFor();
    }
    await open(page, "/users");
    await shot(page, "users", both, { fullPage: true });
    const agent = page.locator('[data-user="assistant"]');
    await agent.locator("summary").first().click();
    await agent.getByLabel("Label, such as “Claude Code”").fill("Claude Code");
    await agent.getByRole("button", { name: /^Create key/ }).click();
    await agent.locator("code.okf-token").waitFor();
    // The key is a secret: its text is covered before the picture.
    await agent
      .locator("code.okf-token")
      .evaluate((n) => (n.textContent = "okfa_••••••••••••••••••••••••••••••••"));
    await element(agent, "api-key", [DOCS]);
    await open(page, "/settings/sources");
    await page.getByRole("button", { name: "New Git source" }).click();
    await page.getByRole("form", { name: "New Git source" }).waitFor();
    await shot(page, "sources", [DOCS], { fullPage: true });
    await open(page, "/settings/folders");
    await shot(page, "folders", [DOCS], { fullPage: true });
    await open(page, "/settings/viewer");
    await shot(page, "extensions", [DOCS], { fullPage: true });
    await open(page, "/settings/print?paper=a5&facing=1&margins=normal");
    await shot(page, "pdf-layout", [DOCS], { fullPage: true });
    // The print view allows no foreign style, so it is opened without `open`.
    await page.goto(`${BASE}/bundles/fina-s1-scp/print/first-espresso?paper=a5&facing=1`);
    await page.locator("#state[data-ready], #save:enabled").first().waitFor({ timeout: 60000 });
    await page.locator("#more summary").click();
    await shot(page, "print-view", [DOCS]);
    await open(page, "/settings/styles");
    await shot(page, "layout", both);
    await open(page, "/status");
    await shot(page, "status", [DOCS]);
    await optional("visibility", async () => {
      await open(page, "/settings/visibility");
      await page
        .getByLabel("Who sees Faulty OKF", { exact: false })
        .first()
        .selectOption("admin");
      await page.getByRole("button", { name: "Save" }).click();
      await page.waitForLoadState("networkidle");
      await open(page, "/settings/visibility");
      await shot(page, "visibility", [DOCS, ARTICLE]);
    });
    await optional("style-editor", async () => {
      await open(page, "/settings/styles/customize");
      await shot(page, "style-editor", [DOCS]);
    });
    await optional("featured", async () => {
      // The button stands on the start page of a bundle, for an admin.
      await open(page, "/bundles/fina-s1");
      await page.getByRole("button", { name: "Feature on home page", exact: true }).click();
      await page.getByRole("button", { name: "Remove from home page", exact: true }).waitFor();
      await open(page, "/");
      await shot(page, "featured", [DOCS]);
    });

    // Commenting and rating, as a user.
    const reader = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      locale: "en-US",
    });
    await reader.addCookies([{ name: "okf-welcome", value: "seen", url: BASE }]);
    const user = await reader.newPage();
    await signIn(user, "ben");
    await open(user, `${READ}/cleaning-and-care/descaling`);
    await user.getByRole("button", { name: "Comment mode" }).click();
    await user.locator("[data-comment-body] p").first().click();
    const dialog = user.getByRole("dialog", { name: "Comments" });
    await dialog
      .getByLabel("New comment")
      .fill("How often do we descale with very soft water?");
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await dialog.getByRole("status").waitFor();
    await shot(user, "comment-dialog", both);
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await shot(user, "comment-mode", both);
    await user.getByRole("button", { name: "End" }).click();
    await user.evaluate("window.scrollTo(0, 0)");
    await shot(user, "comment-bubble", [DOCS]);
    await user.getByRole("button", { name: "1 open comment here, show it" }).click();
    await user.getByRole("dialog", { name: "Comments" }).waitFor();
    await shot(user, "comment-thread", [DOCS]);
    await user.keyboard.press("Escape");
    const rating = user.getByRole("region", { name: "Rate this page" });
    await rating.getByRole("radio", { name: "5 stars" }).click();
    await rating.scrollIntoViewIfNeeded();
    await element(rating, "rating", both);
    await open(user, "/favorites");
    await shot(user, "favorites", [DOCS]);
    await open(user, "/account");
    await shot(user, "account", both, { fullPage: true });
    await optional("own-layout", async () => {
      // One variant is shipped; the admin adds one for the user to choose.
      await page.request.put(`${BASE}/api/styles/evening`, {
        data: { name: "Evening", base: "okf", values: { accent: "#7a3e9d" } },
      });
      await open(user, "/layout");
      await user.locator('[data-style-card="evening"] label').click();
      await user.getByRole("button", { name: /^Use for me/ }).click();
      await user.getByRole("status").filter({ hasText: "Your choice" }).first().waitFor();
      await shot(user, "own-layout", [DOCS]);
    });
    await reader.close();

    // The admin sees every comment.
    await open(page, "/comments");
    await shot(page, "comments", [DOCS]);
  } finally {
    await browser.close();
    try {
      process.kill(-server.pid);
    } catch {
      // already gone
    }
    fs.rmSync(DATA, { recursive: true, force: true });
  }
}

await main();
