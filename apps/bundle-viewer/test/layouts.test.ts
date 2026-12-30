import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  LAYOUT_COLOURS,
  LAYOUT_HEADER_COLOURS,
  layoutStyle,
  layoutTokens,
  resolveLayout,
} from "@okfmono/okf-styles/layout";
import { OKF_STYLE, shippedStyle, shippedStyles } from "@okfmono/okf-styles/style";
import { checkLayouts, sheetFaults, signalColours } from "../scripts/layout-check";
import { layoutSheet } from "../scripts/layout-files";
import { LAYOUT_CLASSES, LAYOUT_PLACES } from "../src/lib/layouts";
import { SHIPPED_LAYOUTS } from "../src/lib/shipped-layouts";
import { cleanUp, tempDir } from "../../../test-support/helpers";

/** The layouts of the viewer and the check that keeps them to the contract. */

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const APP = path.join(ROOT, "apps", "bundle-viewer");
const LAYOUTS = path.join(APP, "layouts");
const read = (...file: string[]) => fs.readFileSync(path.join(ROOT, ...file), "utf8");

/** A copy of the standard with one more layout; `change` alters the folders before the check. */
function check(
  manifest: Record<string, unknown> | null,
  files: Record<string, string | Buffer> = {},
  change?: (directory: string) => void,
) {
  const directory = tempDir("layouts");
  fs.cpSync(path.join(LAYOUTS, "okf"), path.join(directory, "okf"), { recursive: true });
  if (manifest) {
    const folder = path.join(directory, "sample");
    fs.mkdirSync(path.join(folder, "images"), { recursive: true });
    fs.writeFileSync(
      path.join(folder, "layout.json"),
      JSON.stringify({
        interface: 1,
        id: "sample",
        name: "Sample",
        description: { en: "A sample.", de: "Ein Muster." },
        ...manifest,
      }),
    );
    for (const [name, content] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
      fs.writeFileSync(path.join(folder, name), content);
    }
  }
  change?.(directory);
  return checkLayouts(directory);
}
const PICTURE = fs.readFileSync(path.join(LAYOUTS, "okf", "images", "folder.webp"));
const FONT = fs.readFileSync(
  path.join(
    ROOT,
    "packages/okf-styles/fonts/space-grotesk/space-grotesk-latin-wght-normal.woff2",
  ),
);
const LORA = {
  name: "Lora",
  kind: "serif",
  license: "OFL.txt",
  files: [{ file: "lora.woff2", weight: "400 700", subset: "latin" }],
};
const OWN_FONT = { fonts: { heading: "lora" }, ownFonts: { lora: LORA } };
const FONT_FILES: Record<string, string | Buffer> = {
  "fonts/lora.woff2": FONT,
  "fonts/OFL.txt": "The terms.",
};

afterEach(() => cleanUp());

const { layouts, faults } = checkLayouts(LAYOUTS);

describe("the shipped layouts", () => {
  it("keep the contract", () => {
    expect(faults).toEqual([]);
    expect(layouts[0].id).toBe("okf");
  });

  it("are the style variants of the viewer, with OKF as the package ships it", () => {
    expect(SHIPPED_LAYOUTS.map((s) => s.id)).toEqual(layouts.map((layout) => layout.id));
    expect(shippedStyles()).toBe(SHIPPED_LAYOUTS);
    expect(SHIPPED_LAYOUTS[0]).toEqual(OKF_STYLE);
    expect(shippedStyle("hippo").presets).toEqual({
      header: ["ground", "text", "muted", "accent"],
      buttonShape: "pill",
    });
    expect(shippedStyle("playful")).toMatchObject({
      name: "Playground",
      base: { headingWeight: 700, radius: 24 },
      presets: { buttonShape: "pill" },
    });
  });

  it("begin with OKF, whose values are those of the package", () => {
    const tokens = layoutTokens(resolveLayout(layouts[0], layouts[0]));
    const block = read("packages/okf-styles/src/variants.css").match(
      /\[data-style="okf"\]\s*\{([^}]*)\}/,
    )![1];
    const written = [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)];
    expect(written.length).toBeGreaterThan(20);
    for (const [, name, value] of written) expect(tokens[name], name).toBe(value);
  });

  it("read as wide as the components", () => {
    const tokens = layoutTokens(resolveLayout(layouts[0], layouts[0]));
    expect(read("packages/okf-react/src/styles.css")).toContain(
      `--container-okf-prose: ${tokens["--container-okf-prose"]};`,
    );
  });

  it("find every class of the contract in the markup", () => {
    const markup = ["apps/bundle-viewer/src", "packages/okf-react/src", "packages/okf-next/src"]
      .flatMap((directory) =>
        fs
          .readdirSync(path.join(ROOT, directory), { recursive: true, encoding: "utf8" })
          .filter((file) => file.endsWith(".tsx"))
          .map((file) => read(directory, file)),
      )
      .join("\n");
    const missing = LAYOUT_CLASSES.filter(
      (name) => !new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(markup),
    );
    expect(missing).toEqual([]);
  });
});

describe("the code of the viewer", () => {
  it("names no layout but the standard, so that a folder is all a new one needs", () => {
    const written = ["src/lib/layout-files.ts", "src/app/layouts.css"];
    const files = (fs.readdirSync(path.join(APP, "src"), { recursive: true }) as string[])
      .map((file) => path.join("src", file).replaceAll(path.sep, "/"))
      .filter((file) => /\.(tsx?|css)$/.test(file) && !written.includes(file));
    const others = layouts.filter((layout) => layout.id !== "okf");
    const names = new RegExp(
      `\\b(${others.flatMap((layout) => [layout.id, layout.name]).join("|")})\\b`,
    );
    expect(files.length).toBeGreaterThan(50);
    expect(files.filter((file) => names.test(read("apps/bundle-viewer", file)))).toEqual([]);
  });
});

describe("the template and the guide of a layout", () => {
  const template = (file: string) => read("apps/bundle-viewer/layout-template", file);

  it("the template passes the check and looks like the standard", () => {
    const { layouts: checked, faults: found } = check(null, {}, (directory) => {
      const folder = path.join(directory, "template");
      fs.cpSync(path.join(APP, "layout-template"), folder, { recursive: true });
    });
    expect(found).toEqual([]);
    expect(layoutTokens(resolveLayout(checked[1], checked[0]))).toEqual(
      layoutTokens(resolveLayout(checked[0], checked[0])),
    );
  });

  it("the command copies it under a name of its own and leaves a folder as it is", () => {
    const app = tempDir("new-layout");
    for (const part of ["layout-template", "scripts/new-layout.mjs"]) {
      fs.cpSync(path.join(APP, part), path.join(app, part), { recursive: true });
    }
    fs.mkdirSync(path.join(app, "layouts"));
    const run = (...args: string[]) =>
      spawnSync(process.execPath, [path.join(app, "scripts/new-layout.mjs"), ...args]).status;
    expect(run("deep-sea", "Deep $& Sea")).toBe(0);
    const made = (file: string) =>
      fs.readFileSync(path.join(app, "layouts/deep-sea", file), "utf8");
    expect(JSON.parse(made("layout.json"))).toEqual({
      ...JSON.parse(template("layout.json")),
      id: "deep-sea",
      name: "Deep $& Sea",
    });
    expect(made("layout.css")).toContain(':root[data-style="deep-sea"] .okf-tile');
    expect(made("layout.css")).toContain("the layout Deep $& Sea.");
    expect(run("deep-sea", "Again")).toBe(1);
    expect(run("../out", "Out")).toBe(1);
    expect(run("no-name")).toBe(1);
  });

  it("the guide names every colour and every place, and those with a description", () => {
    const guide = read("manuals/developer-handbook/layouts/reference.md");
    const rows = guide.split("\n").filter((line) => line.startsWith("| `"));
    const named = (key: string) => rows.filter((row) => row.includes(`\`${key}\``));
    for (const key of [...Object.keys(LAYOUT_COLOURS), ...Object.keys(LAYOUT_HEADER_COLOURS)]) {
      expect(named(key), key).not.toEqual([]);
    }
    for (const [place, rules] of Object.entries(LAYOUT_PLACES)) {
      const row = named(place).find((line) => line.split("|").length === 6);
      expect(row, place).toBeDefined();
      expect(row!.includes("with `alt`"), place).toBe("described" in rules);
      const { images } = resolveLayout(layouts[0], layouts[0]);
      expect(row!.includes("| empty |"), place).toBe(images[place] === null);
    }
  });

  it("the skill names only paths that exist", () => {
    const skill = read(".claude/skills/layout-building/SKILL.md");
    const paths = [...skill.matchAll(/`((?:apps|manuals|src)\/[^`<>\s]*)`/g)];
    expect(paths.length).toBeGreaterThan(5);
    for (const [, named] of paths) {
      const base = named.startsWith("src/") ? APP : ROOT;
      expect(fs.existsSync(path.join(base, named)), named).toBe(true);
    }
  });
});

describe("the check of a layout", () => {
  it("takes one with a name only, which then looks like the standard", () => {
    const { layouts, faults } = check({});
    expect(faults).toEqual([]);
    const [okf, sample] = layouts;
    expect(layoutTokens(resolveLayout(sample, okf))).toEqual(
      layoutTokens(resolveLayout(okf, okf)),
    );
  });

  it("takes own pictures, an inherited one and an empty place", () => {
    const { layouts, faults } = check(
      {
        credits: "Made for the test.",
        images: { "library-head": { file: "head.webp", focus: "50% 45%" }, "sign-in": null },
      },
      { "images/head.webp": PICTURE },
    );
    expect(faults).toEqual([]);
    const { images } = resolveLayout(layouts[1], layouts[0]);
    expect(images["library-head"]).toEqual({
      file: "head.webp",
      focus: "50% 45%",
      layout: "sample",
    });
    expect(images["sign-in"]).toBeNull();
    expect(images["folder-tile"]).toEqual({ file: "folder.webp", layout: "okf" });
    expect(images["welcome-end"]?.alt?.en).toContain("steel bands");
    expect(Object.keys(images)).toEqual(Object.keys(LAYOUT_PLACES));
  });

  it("takes former identifiers that no layout has", () => {
    const { layouts, faults } = check({ formerIds: ["example"] });
    expect(faults).toEqual([]);
    const style = layoutStyle(resolveLayout(layouts[1], layouts[0]), undefined);
    expect(style.formerIds).toEqual(["example"]);
    expect(check({ formerIds: ["okf"] }).faults).toEqual([
      "sample: layout.json: formerIds: okf is taken",
    ]);
  });

  it("names a wrong key, version, folder name and colour", () => {
    expect(check({ colours: {} }).faults.join()).toContain("colours");
    expect(check({ interface: 2 }).faults.join()).toContain("sample: layout.json: interface");
    expect(check({ id: "other" }).faults).toEqual([
      "sample: layout.json: id is other, the folder sample",
    ]);
    expect(check({ colors: { ink: "red; }" } }).faults.join()).toContain("a colour is");
    expect(check({ images: { cellar: null } }).faults.join()).toContain("cellar");
  });

  it("takes a font of its own, whose files the build finds under a family of the layout", async () => {
    const { layouts, faults } = check(OWN_FONT, FONT_FILES);
    expect(faults).toEqual([]);
    const tokens = layoutTokens(resolveLayout(layouts[1], layouts[0]));
    expect(tokens["--font-okf-display"]).toMatch(/^"okf-sample-lora", Georgia/);
    expect(tokens["--font-okf-body"]).toContain("Inter Variable");
    const sheet = await layoutSheet(layouts, new Set());
    expect(sheet).toContain('font-family: "okf-sample-lora";');
    expect(sheet).toContain('url("../../layouts/sample/fonts/lora.woff2") format("woff2")');
    expect(sheet).toContain("font-weight: 400 700;");
    expect(sheet).toMatch(/unicode-range:\s+U\+0000-00FF/);
  });

  it("names a font that is unknown, unused, missing, too large, no WOFF2 or without a licence", () => {
    const faults = (manifest: object, files = FONT_FILES) =>
      check({ ...OWN_FONT, ...manifest }, files).faults.join("\n");
    expect(faults({ fonts: { heading: "loar" } })).toContain(
      "loar is neither in the catalogue",
    );
    expect(faults({ fonts: { heading: "georgia" } })).toContain("no key of `fonts` names it");
    expect(faults({ ownFonts: { inter: LORA }, fonts: { heading: "inter" } })).toContain(
      "the catalogue has a font of this name",
    );
    expect(faults({ ownFonts: { lora: { ...LORA, license: undefined } } })).toContain(
      "license",
    );
    expect(faults({}, {})).toBe(
      "sample: fonts/lora.woff2 is missing\nsample: fonts/OFL.txt is missing",
    );
    const other = (content: Buffer | string) =>
      faults({}, { ...FONT_FILES, "fonts/lora.woff2": content });
    expect(other("text")).toBe("sample: fonts/lora.woff2 is no WOFF2 file");
    expect(other(Buffer.concat([FONT, Buffer.alloc(200 * 1024)]))).toContain("at most 200");
    expect(check({ fonts: {} }, FONT_FILES).faults).toEqual([
      "sample: fonts/OFL.txt belongs to no font",
      "sample: fonts/lora.woff2 belongs to no font",
    ]);
  });

  it("takes a frame for the tiles and reads the text on its mat", () => {
    const frame = { around: "tile", width: 10, color: "#23272e", mat: 14 };
    const { layouts, faults } = check({ frame });
    expect(faults).toEqual([]);
    const resolved = resolveLayout(layouts[1], layouts[0]);
    expect(layoutTokens(resolved)).toMatchObject({
      "--okf-frame-width": "10px",
      "--okf-frame-mat-color": "var(--color-okf-canvas)",
      "--okf-frame-shadow": "none",
    });
    expect(layoutStyle(resolved, undefined).presets).toEqual({ tileFrame: "tile" });
    expect(layoutStyle(resolveLayout(layouts[0], layouts[0]), undefined).presets).toEqual({});
    const dark = { ...frame, matColor: "#1a2130" };
    expect(check({ frame: dark }).faults.join()).toContain("ink on frame.matColor");
    expect(check({ frame: { ...dark, around: "picture" } }).faults).toEqual([]);
    expect(check({ frame: { ...frame, width: 60 } }).faults.join()).toContain("frame: width");
  });

  it("may leave the tile of a bundle to the drawn cover", () => {
    const { layouts, faults } = check({ images: { "bundle-tile": null } });
    expect(faults).toEqual([]);
    expect(resolveLayout(layouts[1], layouts[0]).images["bundle-tile"]).toBeNull();
  });

  it("never leaves the tile of a folder without a picture", () => {
    expect(check({ images: { "folder-tile": null } }).faults.join()).toContain("folder-tile");
  });

  it("wants a description exactly where a picture says something", () => {
    const alt = { en: "A head", de: "Ein Kopf" };
    const files = { "images/head.webp": PICTURE };
    const faults = (images: object) =>
      check({ credits: "Made for the test.", images }, files).faults.join();
    expect(faults({ "welcome-end": { file: "head.webp" } })).toContain("needs `alt`");
    expect(faults({ "welcome-end": { file: "head.webp", alt } })).toBe("");
    expect(faults({ empty: { file: "head.webp", alt } })).toContain("decoration");
  });

  it("names a missing, an unused, a large and a false picture, and missing credits", () => {
    const images = { empty: { file: "empty.webp" } };
    expect(check({ images }).faults).toEqual([
      "sample: layout.json: own pictures need `credits`",
      "sample: images/empty.webp is missing",
    ]);
    const credits = "Made for the test.";
    expect(check({ credits }, { "images/left.webp": PICTURE }).faults).toEqual([
      "sample: images/left.webp stands in no place",
    ]);
    const large = Buffer.concat([PICTURE, Buffer.alloc(300 * 1024)]);
    expect(check({ credits, images }, { "images/empty.webp": large }).faults.join()).toContain(
      "at most 300",
    );
    expect(check({ credits, images }, { "images/empty.webp": "text" }).faults).toEqual([
      "sample: images/empty.webp is not the format its name says",
    ]);
  });

  it("keeps the safety messages readable, so that a page is never dark", () => {
    expect(Object.keys(signalColours())).toEqual([
      "danger",
      "warning",
      "caution",
      "notice",
      "environment",
    ]);
    const found = check({ colors: { surface: "#1a2130" } }).faults.join("\n");
    expect(found).toContain("the safety message danger on surface has a contrast of 2.05:1");
    expect(found).not.toContain("on canvas");
  });

  it("computes the contrast with the inherited values", () => {
    // Light text on the light ground of the standard.
    expect(check({ colors: { ink: "#c0c0c0" } }).faults.join()).toContain(
      "sample: layout.json: ink on canvas has a contrast of 1.",
    );
    // A dark header with the dark text it takes over from the page.
    expect(check({ colors: { header: "#101010" } }).faults.join()).toContain(
      "headerInk on header",
    );
  });

  it("wants a whole standard, and one at all", () => {
    const { faults } = check(null, {}, (directory) => {
      const file = path.join(directory, "okf", "layout.json");
      const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
      delete manifest.colors.line;
      delete manifest.images.empty;
      fs.writeFileSync(file, JSON.stringify(manifest));
    });
    expect(faults).toEqual([
      "okf: layout.json: the standard must name colors.line",
      "okf: layout.json: the standard must name images.empty",
    ]);
    expect(
      check({}, {}, (directory) => fs.rmSync(path.join(directory, "okf"), { recursive: true }))
        .faults,
    ).toEqual(["okf: the standard layout is missing"]);
  });

  it("names a file that does not belong to a layout", () => {
    expect(check({}, { "script.js": "" }).faults).toEqual([
      "sample: script.js does not belong to a layout",
    ]);
  });
});

describe("the check of a style sheet", () => {
  const faults = (css: string) => sheetFaults("sample", css);
  const SCOPE = ':root[data-style="sample"]';

  it("takes rules under the layout, with media queries, own animations and drawings", () => {
    expect(
      faults(`
        ${SCOPE} { --sample-shadow: 0 1px 2px #0002; }
        ${SCOPE} :is(.okf-tile, .okf-cover):hover { background: url("data:image/svg+xml,%3Csvg%3E"); }
        @media (min-width: 48rem) { ${SCOPE} .okf-tile { animation: okf-sample-bob 5s; } }
        @keyframes okf-sample-bob { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
      `),
    ).toEqual([]);
  });

  it("refuses a rule for other layouts, also as the second of a list", () => {
    expect(faults(".okf-tile { color: red; }")[0]).toContain("must begin with");
    expect(faults(`${SCOPE} .okf-tile, body { color: red; }`)).toEqual([
      `body: must begin with ${SCOPE}`,
    ]);
    expect(faults(`@media print { h1 { color: red; } }`)[0]).toContain("h1");
  });

  it("refuses a class beyond the contract, files, imports and nesting", () => {
    expect(faults(`${SCOPE} .okf-hazard { display: none; }`)).toEqual([
      ".okf-hazard is no class of the contract",
    ]);
    expect(faults(`${SCOPE} { background: url(https://example.com/a.png); }`)[0]).toContain(
      "loads a file",
    );
    const drawing = `url("data:image/svg+xml,%3Crect filter='url(%23k)'/%3E")`;
    expect(faults(`${SCOPE} { background: ${drawing}; }`)).toEqual([]);
    expect(faults(`${SCOPE} { background: ${drawing}, url("/a.png"); }`)[0]).toContain(
      "/a.png",
    );
    expect(faults(`@import "other.css";`)).toEqual(["@import is not allowed"]);
    expect(faults(`@keyframes bob { to { opacity: 0; } }`)[0]).toContain("okf-sample-");
    expect(faults(`${SCOPE} { .okf-tile { color: red; } }`)[0]).toContain("inside another");
    expect(faults(`${SCOPE} {`)[0]).toContain("does not parse");
  });
});
