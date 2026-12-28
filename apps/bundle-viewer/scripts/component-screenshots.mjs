/**
 * Takes the example pictures of the bundle `manuals/okf-ui-components`: one
 * picture of each component as it stands in the running viewer, once in the
 * style variant OKF and once in Playground. Starts the bundle viewer on the
 * library of the examples with a fresh data directory, creates the first
 * admin and a user, leaves a comment and a rating, and photographs each
 * component by its element, in English, at a width of 1280 pixels.
 *
 *   npm run screenshots:components --workspace=apps/bundle-viewer
 *
 * The pictures go into `images/components/` of the bundle, named
 * `<component>.png` for OKF and `<component>-playground.png` for
 * Playground. Playground is shown by the attribute `data-style="playful"`
 * on `html`, which is all the variant needs (`layouts.css`).
 *
 * Needs Playwright with its Chromium (`PLAYWRIGHT_BROWSERS_PATH` in a cloud
 * container) and a free port 3395. The data directory is removed afterwards.
 * The picture of the related pages needs `OKF_EMBEDDING_MODEL`. Where the
 * model cannot be fetched, `OKF_SHOTS_MODELS` names a directory that holds it.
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
const PORT = Number(process.env.OKF_SHOTS_PORT ?? 3395);
const BASE = `http://localhost:${PORT}`;
const OUT = path.join(ROOT, "manuals/okf-ui-components/images/components");
const TOKEN = crypto.randomBytes(24).toString("hex");
const PASSWORD = crypto.randomBytes(12).toString("hex");
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), "okf-component-shots-"));
/** Only these pictures, when names are given on the command line. */
const ONLY = new Set(process.argv.slice(2));

const READ = "/bundles/fina-s1/read";
/** The room around an element in its picture, in pixels. */
const PAD = 16;
const PAGE = `${READ}/cleaning-and-care/descaling`;
const SCP = "/bundles/fina-s1-scp/read";
const ACME = "/bundles/okf-acme-retail/read";
const STYLES = [
  { style: "okf", suffix: "" },
  { style: "playful", suffix: "-playground" },
];

/** Starts the viewer and waits until it answers. */
async function start() {
  if (process.env.OKF_SHOTS_MODELS) {
    fs.cpSync(process.env.OKF_SHOTS_MODELS, path.join(DATA, "models"), { recursive: true });
  }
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

/** A page in a style variant, quiet: fonts loaded, no motion, no dev indicator. */
async function open(page, address, style) {
  await page.goto(`${BASE}${address}`);
  await page.waitForLoadState("networkidle");
  await page.evaluate((s) => {
    document.documentElement.setAttribute("data-style", s);
  }, style);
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
  await page.waitForTimeout(300);
}

/** Opens the panel of a page and every closed part in it. */
async function details(page) {
  await page.getByRole("button", { name: "Page details" }).first().click();
  const panel = page.getByRole("dialog", { name: "Page details" });
  await panel.waitFor();
  await panel.locator("details").evaluateAll((all) => all.forEach((d) => (d.open = true)));
  await page.waitForTimeout(400);
}

/** Opens every closed part of the page. */
const unfold = (selector) => async (page) => {
  await page.locator(selector).evaluateAll((all) => all.forEach((d) => (d.open = true)));
};

async function signIn(page, username) {
  await page.goto(`${BASE}/sign-in`);
  await page.waitForLoadState("networkidle");
  const form = page.getByRole("form", { name: "Sign in" });
  await form.getByLabel("Username").fill(username);
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(`${BASE}/`);
}

/**
 * The pictures. `as` names who looks: a guest, the admin or the user.
 * `select` is the element; `max` cuts a tall one at that height; `clip` takes
 * a fixed part of the window instead.
 */
const SHOTS = [
  // Reading a page.
  { name: "reading-layout", url: PAGE, clip: { x: 0, y: 0, width: 1280, height: 800 } },
  { name: "page-panel", url: PAGE, prepare: details, select: ".okf-page-panel", max: 800 },
  { name: "page-panel-button", url: PAGE, select: ".okf-page-panel-button >> visible=true" },
  { name: "okf-markdown", url: PAGE, select: ".okf-content", max: 560 },
  {
    name: "image-viewer",
    url: PAGE,
    prepare: async (page) => {
      await page.locator(".okf-content img.okf-image").first().click();
      await page.locator("dialog.okf-image-viewer[open]").waitFor();
      await page.waitForTimeout(400);
    },
    clip: { x: 0, y: 0, width: 1280, height: 800 },
  },
  { name: "breadcrumbs", url: PAGE, select: ".okf-breadcrumbs" },
  { name: "page-neighbours", url: PAGE, select: ".okf-neighbours" },
  {
    name: "related-pages",
    url: PAGE,
    model: true,
    prepare: async (page, style) => {
      // They stand there once the vectors of every page are computed.
      for (let i = 0; i < 60 && !(await page.locator(".okf-related").count()); i++) {
        await page.waitForTimeout(5000);
        await open(page, PAGE, style);
      }
    },
    select: ".okf-related",
  },
  {
    name: "table-of-contents",
    url: PAGE,
    select: "nav[aria-label='Contents'] >> visible=true",
    max: 640,
  },
  { name: "head-line", url: PAGE, prepare: details, select: ".okf-page-panel .okf-head" },
  { name: "page-tags", url: PAGE, select: ".okf-page-tags" },
  {
    name: "compact-markers",
    url: "/search?q=gross%20margin",
    select: ".okf-hit:has(.okf-markers)",
  },
  {
    name: "all-front-matter",
    url: PAGE,
    prepare: async (page) => {
      await details(page);
      await page.getByRole("tab", { name: "Technical" }).click();
    },
    select: ".okf-page-panel .okf-front-matter",
    max: 480,
  },
  {
    name: "path-field",
    url: `${ACME}/computations/revenue-ytd`,
    prepare: async (page) => {
      await details(page);
      await page.getByRole("tab", { name: "Technical" }).click();
    },
    select: ".okf-page-panel .okf-contract .okf-path-field >> xpath=../..",
  },
  {
    name: "linked-from",
    url: PAGE,
    prepare: async (page) => {
      await details(page);
      await page.getByRole("tab", { name: "Connections" }).click();
    },
    select: ".okf-page-panel .okf-linked-from",
  },
  {
    name: "embed-frame",
    url: "/bundles/faulty-scp/read/embeds/deep-1",
    select: ".okf-embed",
    max: 480,
  },
  {
    name: "embed-view-switch",
    url: "/bundles/faulty-scp/read/embeds/deep-1",
    select: ".okf-embed-view",
  },
  { name: "hazard-box", url: `${SCP}/cleaning-and-care/descaling`, select: ".okf-hazard" },
  {
    name: "collapsible-hazards",
    url: `${SCP}/cleaning-and-care/descaling`,
    prepare: async (page) => {
      // What the component does on loading a page in the setting `closed`.
      await page.evaluate(() => {
        document.documentElement.setAttribute("data-hazards-collapsible", "closed");
        for (const hazard of document.querySelectorAll(".okf-hazard")) {
          const panel = hazard.querySelector(":scope > .okf-hazard__head");
          if (!panel) continue;
          hazard.setAttribute("data-collapsible", "closed");
          hazard.setAttribute("data-collapsed", "");
          panel.setAttribute("role", "button");
          panel.setAttribute("aria-expanded", "false");
        }
      });
      await page.waitForTimeout(300);
    },
    select: ".okf-hazard",
  },

  // Trust and concepts.
  {
    name: "badges",
    url: `${ACME}/metrics/gross-margin`,
    select: ".okf-badges >> visible=true",
  },
  {
    name: "tier-badge",
    url: `${ACME}/metrics/gross-margin`,
    select: ".okf-badge--tier >> visible=true",
  },
  {
    name: "deprecated-banner",
    url: `${ACME}/metrics/gross-margin-legacy`,
    select: ".okf-banner--deprecated",
  },
  {
    name: "stale-notice",
    url: "/bundles/faulty-okf/read/trust/stale",
    select: ".okf-notice--stale",
  },
  {
    name: "provenance-panel",
    url: `${ACME}/metrics/gross-margin`,
    prepare: details,
    select: ".okf-page-panel .okf-provenance",
    max: 560,
  },
  {
    name: "sources-panel",
    url: `${ACME}/metrics/gross-margin`,
    prepare: details,
    select: ".okf-page-panel .okf-sources",
    max: 560,
  },
  {
    name: "concept-panel",
    url: `${SCP}/cleaning-and-care/descaling`,
    prepare: async (page) => {
      await details(page);
      await page.getByRole("tab", { name: "Technical" }).click();
    },
    select: ".okf-page-panel__technical .okf-concept",
    max: 640,
  },
  {
    name: "newer-revision-notice",
    url: "/bundles/faulty-scp/read/copies/hardness-de",
    select: ".okf-notice--newer",
  },
  {
    name: "contract-card",
    url: `${ACME}/computations/revenue-ytd`,
    prepare: async (page) => {
      await details(page);
      await page.getByRole("tab", { name: "Technical" }).click();
    },
    select: ".okf-page-panel .okf-contract",
    max: 640,
  },

  // Search.
  {
    name: "search-field",
    url: PAGE,
    prepare: async (page) => {
      await page
        .getByRole("banner")
        .getByRole("button", { name: "Search", exact: true })
        .click();
      await page.getByRole("combobox", { name: "Search all bundles" }).fill("water");
      await page.getByRole("listbox", { name: "Suggestions" }).waitFor();
      await page.waitForTimeout(400);
    },
    clip: { x: 0, y: 0, width: 1280, height: 520 },
  },
  {
    name: "scope-picker",
    url: "/search?q=margin",
    prepare: async (page) => {
      await page
        .getByRole("group", { name: "Search in" })
        .getByRole("button", { name: "Choose bundles" })
        .click();
      await page.waitForTimeout(300);
    },
    select: "form[role=search]",
    max: 560,
  },
  { name: "result-count", url: "/search?q=water", select: ".okf-result-count" },
  {
    name: "active-filters",
    url: "/search?q=water&type=Procedure",
    select: ".okf-active-filters",
  },
  {
    name: "search-facets",
    url: "/search?q=water",
    prepare: unfold(".okf-facets"),
    select: ".okf-facets",
  },
  { name: "search-hits", url: "/search?q=water", select: ".okf-hits", max: 520 },
  { name: "wider-search", url: "/search?q=margin&bundle=fina-s1", select: ".okf-wider-search" },
  { name: "paging", url: "/search?q=water", select: ".okf-paging" },

  // Tags and graph.
  { name: "tag-cloud", url: "/tags?bundle=fina-s1", select: ".okf-tag-cloud", max: 480 },
  { name: "type-cloud", url: "/types", select: ".okf-tag-cloud" },
  { name: "tagged-pages", url: "/tags/descaling", select: ".okf-hits", max: 480 },
  {
    name: "graph-view",
    url: "/graph?bundle=fina-s1",
    prepare: (page) => page.waitForTimeout(2500),
    select: ".okf-graph-view",
    max: 720,
  },
  {
    name: "graph-legend",
    url: "/graph?bundle=fina-s1",
    prepare: unfold(".okf-graph-legend"),
    select: ".okf-graph-legend",
  },
  {
    name: "graph-list",
    url: "/graph?bundle=fina-s1",
    prepare: unfold(".okf-graph-list"),
    select: ".okf-graph-list",
    max: 480,
  },
  {
    name: "local-graph",
    url: PAGE,
    prepare: async (page) => {
      await details(page);
      await page
        .getByRole("dialog", { name: "Page details" })
        .getByRole("tab", { name: "Connections" })
        .click();
      await page.waitForTimeout(2500);
    },
    select: ".okf-page-panel",
    max: 800,
  },

  // Findings, sources and status.
  {
    name: "findings-by-file",
    url: "/bundles/faulty-okf/findings",
    select: ".okf-findings-by-file",
    max: 560,
  },
  {
    name: "finding-filter",
    url: "/bundles/faulty-okf/findings",
    select: ".okf-finding-filter",
  },
  {
    name: "finding-counts",
    url: "/bundles/faulty-okf/findings",
    select: ".okf-finding-counts",
  },
  { name: "finding-item", url: "/bundles/faulty-okf/findings", select: ".okf-finding" },
  { name: "finding-summary", url: "/status", as: "admin", select: ".okf-finding-summary" },
  { name: "source-list", url: "/about", select: ".okf-sources-list", max: 560 },
  { name: "status-rows", url: "/status", as: "admin", select: ".okf-status-rows" },
  { name: "read-now-button", url: "/status", as: "admin", select: ".okf-status-read" },

  // Accounts and settings.
  { name: "sign-in-form", url: "/sign-in", select: "form[aria-label='Sign in']" },
  { name: "account-menu", url: "/", as: "admin", select: "header", max: 120 },
  { name: "header-menu", url: "/", select: "header", max: 120 },
  { name: "account-manager", url: "/account", as: "user", select: ".okf-stack", max: 720 },
  { name: "user-manager", url: "/users", as: "admin", select: ".okf-stack", max: 720 },
  {
    name: "new-folder",
    url: "/settings/folders",
    as: "admin",
    select: "form:has(select[name='parent'])",
  },
  {
    name: "library-title-form",
    url: "/settings/folders",
    as: "admin",
    select: "form:has(input[name='title'])",
  },
  {
    name: "folder-forms",
    url: "/settings/folders/documentation",
    as: "admin",
    select: ".okf-stack",
    max: 720,
  },
  {
    name: "source-manager",
    url: "/settings/sources",
    as: "admin",
    select: ".okf-stack:has(> .okf-source-rows)",
    max: 560,
  },
  {
    name: "style-choice",
    url: "/settings/styles",
    as: "admin",
    select: ".okf-style-choice",
    max: 720,
  },
  { name: "style-sample", url: "/settings/styles", as: "admin", select: ".okf-style-sample" },
  {
    name: "style-editor",
    url: "/settings/styles/customize",
    as: "admin",
    select: ".okf-style-editor",
    max: 720,
  },
  {
    name: "personal-style-choice",
    url: "/layout",
    as: "user",
    select: ".okf-style-choice",
    max: 640,
  },

  // Comments and ratings.
  {
    name: "comment-mode",
    url: PAGE,
    as: "user",
    prepare: async (page) => {
      await page.getByRole("button", { name: "Comment mode" }).click();
      await page.waitForTimeout(400);
    },
    clip: { x: 0, y: 0, width: 1280, height: 800 },
  },
  {
    name: "comment-dialog",
    url: PAGE,
    as: "user",
    prepare: async (page) => {
      await page.getByRole("button", { name: "1 open comment here, show it" }).click();
      await page.getByRole("dialog", { name: "Comments" }).waitFor();
      await page.waitForTimeout(400);
    },
    clip: { x: 0, y: 0, width: 1280, height: 800 },
  },
  { name: "page-comment-button", url: PAGE, as: "user", select: ".okf-page-comments" },
  {
    name: "comment-list",
    url: "/comments",
    as: "admin",
    select: ".okf-comment-list",
    max: 560,
  },
  { name: "rating-line", url: PAGE, as: "user", select: ".okf-rating" },
  { name: "favorite-list", url: "/favorites", as: "user", select: ".okf-favorites", max: 560 },

  // The components of the viewer.
  { name: "folder-grid", url: "/", select: "ul:has(.okf-tile)", max: 560 },
  { name: "bundle-grid", url: "/folders/documentation", select: "ul:has(.okf-tile)", max: 560 },
  {
    name: "bundle-home",
    url: "/bundles/fina-s1",
    clip: { x: 0, y: 0, width: 1280, height: 800 },
  },
  {
    name: "feature-toggle",
    url: "/bundles/fina-s1",
    as: "admin",
    select: "button:has-text('Feature on home page')",
  },
  {
    name: "reading-page",
    url: `${SCP}/cleaning-and-care/descaling`,
    clip: { x: 0, y: 0, width: 1280, height: 800 },
  },
  { name: "page-hazards", url: `${SCP}/cleaning-and-care/descaling`, select: ".okf-hazard" },
  { name: "feature-settings", url: "/settings", as: "admin", select: "#featured" },
  {
    name: "bundle-choice",
    url: "/graph?bundle=fina-s1",
    select: "form[method=get]:has(select)",
  },
  {
    name: "graph-options",
    url: "/graph?bundle=fina-s1",
    select: "form:has(input[type=checkbox])",
  },
  { name: "language-switch", url: "/", select: "form:has(button:has-text('DE'))" },
  {
    name: "panorama",
    url: "/bundles/fina-s1",
    as: "admin",
    prepare: async (page, style) => {
      const feature = page.getByRole("button", { name: "Feature on home page", exact: true });
      if (await feature.isVisible()) {
        await feature.click();
        await page
          .getByRole("button", { name: "Remove from home page", exact: true })
          .waitFor();
      }
      await page.goto(`${BASE}/`);
      await page.waitForLoadState("networkidle");
      await page.evaluate((s) => document.documentElement.setAttribute("data-style", s), style);
      await page.waitForTimeout(300);
    },
    select: ".okf-feature",
    max: 560,
  },
  {
    name: "layout-image",
    url: "/search?q=zzzxq",
    only: "playful",
    clip: { x: 0, y: 0, width: 1280, height: 800 },
  },
];

/**
 * Makes a picture smaller as a PNG with a palette, through sharp, which
 * Next.js brings along. Without sharp the picture stays as Chromium took it.
 */
let shrink = async (buffer) => buffer;
try {
  const sharp = (await import("sharp")).default;
  shrink = (buffer) =>
    sharp(buffer)
      .png({ palette: true, quality: 92, effort: 8, compressionLevel: 9 })
      .toBuffer();
} catch {
  // sharp is not there: the pictures stay larger.
}

/** Takes one picture of a shot in both style variants. */
async function take(pages, shot) {
  const page = pages[shot.as ?? "guest"];
  for (const { style, suffix } of STYLES) {
    if (shot.only && shot.only !== style) continue;
    await open(page, shot.url, style);
    if (shot.prepare) await shot.prepare(page, style);
    let buffer;
    if (shot.clip) {
      buffer = await page.screenshot({ animations: "disabled", clip: shot.clip });
    } else {
      const element = page.locator(shot.select).first();
      await element.waitFor({ state: "visible", timeout: 10000 });
      await element.scrollIntoViewIfNeeded();
      const box = await element.boundingBox();
      if (shot.max && box.height > shot.max) {
        await page.evaluate((y) => window.scrollBy(0, y - 96), box.y);
        const top = await element.boundingBox();
        buffer = await page.screenshot({
          animations: "disabled",
          clip: {
            x: Math.max(0, top.x - PAD),
            y: Math.max(0, top.y - PAD),
            width: Math.min(
              page.viewportSize().width - Math.max(0, top.x - PAD),
              top.width + 2 * PAD,
            ),
            height: shot.max,
          },
        });
      } else {
        // A little room around the element, as far as the window allows.
        const size = page.viewportSize();
        const x = Math.max(0, box.x - PAD);
        const y = Math.max(0, box.y - PAD);
        buffer = await page.screenshot({
          animations: "disabled",
          clip: {
            x,
            y,
            width: Math.min(size.width - x, box.width + 2 * PAD),
            height: Math.min(size.height - y, box.height + 2 * PAD),
          },
        });
      }
    }
    fs.writeFileSync(path.join(OUT, `${shot.name}${suffix}.png`), await shrink(buffer));
  }
  console.log(shot.name);
}

async function main() {
  const server = await start();
  const browser = await chromium.launch();
  const failed = [];
  try {
    const context = async () => {
      const c = await browser.newContext({
        viewport: { width: 1280, height: 1000 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
        locale: "en-US",
      });
      await c.addCookies([{ name: "okf-welcome", value: "seen", url: BASE }]);
      return c;
    };
    const guest = await (await context()).newPage();
    const admin = await (await context()).newPage();
    const user = await (await context()).newPage();

    // The first admin releases every bundle to everyone and adds a user.
    await admin.goto(`${BASE}/sign-in`);
    await admin.waitForLoadState("networkidle");
    const first = admin.getByRole("form", { name: "Create the first admin" });
    // The form of the first admin shows only now, before anyone has an account.
    if (!ONLY.size || ONLY.has("first-admin-form")) {
      fs.mkdirSync(OUT, { recursive: true });
      for (const { style, suffix } of STYLES) {
        await admin.evaluate(
          (s) => document.documentElement.setAttribute("data-style", s),
          style,
        );
        await admin.waitForTimeout(300);
        const shot = await first.screenshot({ animations: "disabled" });
        fs.writeFileSync(path.join(OUT, `first-admin-form${suffix}.png`), await shrink(shot));
      }
      console.log("first-admin-form");
    }
    await first.getByLabel("Name", { exact: true }).fill("Anna Berg");
    await first.getByLabel("Username").fill("anna.berg");
    await first.getByLabel("Setup token").fill(TOKEN);
    await first.locator('input[name="password"]').fill(PASSWORD);
    await first.locator('input[name="passwordRepeat"]').fill(PASSWORD);
    await first.getByRole("button", { name: "Create" }).click();
    await admin.locator("main").getByRole("status").waitFor();
    await signIn(admin, "anna.berg");
    await admin.goto(`${BASE}/settings/visibility`);
    await admin.waitForLoadState("networkidle");
    for (const level of await admin.locator('select[name^="level:"]').all()) {
      await level.selectOption("everyone");
    }
    await admin.getByRole("button", { name: "Save" }).click();
    await admin.locator("[data-visibility-saved]").waitFor();
    await admin.goto(`${BASE}/users`);
    await admin.waitForLoadState("networkidle");
    const create = admin.getByRole("form", { name: "New account" });
    await create.getByLabel("Name", { exact: true }).fill("Ben Lehmann");
    await create.getByLabel("Username").fill("ben");
    await create.getByLabel("Initial password").fill(PASSWORD);
    await create.getByLabel("Repeat the password").fill(PASSWORD);
    await create.getByLabel("Role").selectOption("user");
    await create.getByRole("button", { name: "Create" }).click();
    await create.getByRole("status").waitFor();

    // The user leaves a comment and five stars, so that both have something to show.
    await signIn(user, "ben");
    await user.goto(`${BASE}${PAGE}`);
    await user.waitForLoadState("networkidle");
    await user.getByRole("button", { name: "Comment mode" }).click();
    await user.locator("[data-comment-body] p").first().click();
    const dialog = user.getByRole("dialog", { name: "Comments" });
    await dialog
      .getByLabel("New comment")
      .fill("How often do we descale with very soft water?");
    await dialog.getByRole("button", { name: "Save comment" }).click();
    await dialog.getByRole("status").waitFor();
    await dialog.getByRole("button", { name: "Close" }).first().click();
    await user.getByRole("button", { name: "End" }).click();
    const rating = user.getByRole("region", { name: "Rate this page" });
    await rating.getByRole("radio", { name: "5 stars" }).click();
    await user.waitForTimeout(500);

    fs.mkdirSync(OUT, { recursive: true });
    const pages = { guest, admin, user };
    for (const shot of SHOTS) {
      if (ONLY.size && !ONLY.has(shot.name)) continue;
      if (shot.model && !process.env.OKF_EMBEDDING_MODEL) {
        console.log(`${shot.name}: left as it is, OKF_EMBEDDING_MODEL is not set`);
        continue;
      }
      try {
        await take(pages, shot);
      } catch (error) {
        failed.push(shot.name);
        console.log(`${shot.name}: skipped (${String(error).split("\n")[0]})`);
      }
    }
  } finally {
    await browser.close();
    try {
      process.kill(-server.pid);
    } catch {
      // already gone
    }
    fs.rmSync(DATA, { recursive: true, force: true });
  }
  if (failed.length) {
    console.log(`Not taken: ${failed.join(", ")}`);
    process.exitCode = 1;
  }
}

await main();
