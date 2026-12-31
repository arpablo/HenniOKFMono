import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cleanUp, tempDir } from "../test-support/helpers";

/**
 * The shared style sheet of `@okfmono/okf-react` with Tailwind CSS 4, as an
 * application uses it: its own style sheet imports Tailwind and then the one
 * of the package, and the Tailwind CLI compiles both.
 */

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// Run by Node itself: on Windows the entry of node_modules/.bin is a script of cmd.exe.
const CLI = path.join(ROOT, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
/** A path as CSS takes it, where a backslash starts an escape. */
const inCss = (file: string) => file.replaceAll("\\", "/");
const STYLES = path.join(ROOT, "packages", "okf-react", "src", "styles.css");
const TAILWIND = path.join(ROOT, "node_modules", "tailwindcss", "index.css");

describe("the style sheet of the components", () => {
  let css = "";
  beforeAll(() => {
    const dir = tempDir("styles");
    const input = path.join(dir, "app.css");
    const output = path.join(dir, "out.css");
    fs.writeFileSync(input, `@import "${inCss(TAILWIND)}";\n@import "${inCss(STYLES)}";\n`);
    execFileSync(process.execPath, [CLI, "-i", input, "-o", output], {
      cwd: dir,
      stdio: "pipe",
    });
    css = fs.readFileSync(output, "utf8");
  }, 60_000);
  afterAll(() => cleanUp());

  it("brings its tokens as theme variables", () => {
    expect(css).toMatch(/--color-okf-accent:\s*oklch\(52% 0\.2 256\)/);
    expect(css).toMatch(/--font-okf-mono:/);
    for (const slot of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "none"]) {
      expect(css).toMatch(new RegExp(`--color-okf-graph-${slot}:`));
    }
  });

  it("holds the rules of the components", () => {
    for (const cls of [
      ".okf-finding",
      ".okf-findings-by-file__title",
      ".okf-older-versions__title",
      ".okf-coverage__fill",
      ".okf-finding-counts__item",
      ".okf-finding-filter__link",
      ".okf-finding-summary",
      ".okf-source-state__rows",
      ".okf-breadcrumbs",
      ".okf-neighbour--next",
      ".okf-toc__entry",
      ".okf-linked-from__kind",
      ".okf-related__title",
      ".okf-chip--active",
      ".okf-facet__select",
      ".okf-hit__title",
      ".okf-hit__source",
      ".okf-hit__more",
      ".okf-search-filters",
      ".okf-excerpt",
      ".okf-paging",
      ".okf-badge--human-reviewed",
      ".okf-head__value",
      ".okf-graph__canvas",
      ".okf-graph--full",
      '.okf-graph-swatch[data-slot="none"]',
      ".okf-graph-list__table",
      ".okf-local-graph__depth",
      ".okf-graph-stage",
      "dialog.okf-image-viewer",
      ".okf-image-viewer__close",
      ".okf-tag-cloud__list",
      ".okf-tag-cloud__step-5",
      ".okf-tags a",
      ".okf-form--grid",
      ".okf-button--danger",
      ".okf-account-menu__panel",
      ".okf-account-card__keys",
      ".okf-token",
      ".okf-title",
      ".okf-subtitle",
      ".okf-link",
      ".okf-comment__body",
      ".okf-comment-bar",
      ".okf-comment-list__filter",
      ".okf-dialog-close",
      ".okf-comment-bubble",
      '.okf-notice[data-kind="error"]',
    ]) {
      expect(css, cls).toContain(cls);
    }
  });

  it("lets Tailwind find the utilities the components use", () => {
    // `sr-only` stands only in the components of the package, found through `@source`.
    expect(css).toMatch(/\.sr-only\s*\{/);
  });

  it("names in its rules only tokens it defines or Tailwind brings", () => {
    const source = fs.readFileSync(STYLES, "utf8");
    const defined = new Set([...source.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
    const used = new Set([...source.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]));
    const missing = [...used].filter((v) => !defined.has(v) && !v.startsWith("--tw-"));
    expect(missing).toEqual([]);
  });
});

describe("the style sheets of the variants", () => {
  let css = "";
  beforeAll(() => {
    const dir = tempDir("variants");
    const input = path.join(dir, "app.css");
    const output = path.join(dir, "out.css");
    const own = path.join(ROOT, "packages", "okf-styles", "src");
    fs.writeFileSync(
      input,
      [TAILWIND, STYLES, path.join(own, "fonts.css"), path.join(own, "variants.css")]
        .map((f) => `@import "${inCss(f)}";`)
        .join("\n"),
    );
    execFileSync(process.execPath, [CLI, "-i", input, "-o", output], {
      cwd: dir,
      stdio: "pipe",
    });
    css = fs.readFileSync(output, "utf8");
  }, 60_000);
  afterAll(() => cleanUp());

  it("bring the three fonts and the token block of the variant OKF", () => {
    for (const family of [
      "Inter Variable",
      "Space Grotesk Variable",
      "JetBrains Mono Variable",
    ]) {
      expect(css).toContain(`font-family: "${family}"`);
    }
    expect(css).toContain(`[data-style="okf"]`);
    expect(css).toMatch(/--color-okf-header:/);
    expect(css).toMatch(/\.max-w-okf-prose|--container-okf-prose/);
  });
});
