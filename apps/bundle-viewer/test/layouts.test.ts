import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { layoutTokens, resolveLayout } from "@okfmono/okf-styles/layout";
import { STYLES, shippedStyle } from "@okfmono/okf-styles/style";
import { checkLayouts, sheetFaults } from "../scripts/layout-check";
import { layoutFiles } from "../scripts/layout-files";
import { LAYOUT_CLASSES, LAYOUT_PICTURE_CLASSES, LAYOUT_PLACES } from "../src/lib/layouts";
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
      fs.writeFileSync(path.join(folder, name), content);
    }
  }
  change?.(directory);
  return checkLayouts(directory);
}
const PICTURE = fs.readFileSync(path.join(LAYOUTS, "okf", "images", "folder.webp"));

afterEach(() => cleanUp());

describe("the shipped layouts", () => {
  const { layouts, faults } = checkLayouts(LAYOUTS);

  it("keep the contract", () => {
    expect(faults).toEqual([]);
    expect(layouts[0].id).toBe("okf");
  });

  // A failure here after a change of a folder: `npm run layouts` writes the list anew.
  it("stand in the list the pages read", async () => {
    await expect(await layoutFiles(layouts)).toMatchFileSnapshot(
      path.join(APP, "src/lib/layout-files.ts"),
    );
  });

  it.each(STYLES.map((s) => s.id))("%s has the values of the style sheets", (id) => {
    const layout = layouts.find((l) => l.id === id)!;
    const tokens = layoutTokens(resolveLayout(layout, layouts[0]));
    const block = new RegExp(`\\n\\[data-style="${id}"\\]\\s*\\{([^}]*)\\}`).exec(
      read("packages/okf-styles/src/variants.css"),
    )![1];
    const written = [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)];
    expect(written.length).toBeGreaterThan(20);
    // The own colours of Playground still have the short name `play` there.
    for (const [, name, value] of written) {
      expect(tokens[name.replace("-okf-play-", "-okf-playful-")], name).toBe(value);
    }
    expect(layout.measures?.headingWeight).toBe(shippedStyle(id).base.headingWeight);
    expect(layout.presets?.buttonShape).toBe(shippedStyle(id).presets.buttonShape ?? "radius");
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

  it("need no class beyond the contract in the style sheets that still stand in the app", () => {
    const used = ["playful.css", "rhino.css"].flatMap((file) =>
      [
        ...read("apps/bundle-viewer/src/app", file)
          .replace(/\/\*[\s\S]*?\*\/|"[^"]*"/g, "")
          .matchAll(/\.([a-z][\w-]*)/g),
      ].map((match) => match[1]),
    );
    const known = new Set<string>([...LAYOUT_CLASSES, ...LAYOUT_PICTURE_CLASSES]);
    const beyond = [...new Set(used)].filter((name) => !known.has(name));
    expect(beyond).toEqual([]);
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

  it("names a wrong key, version, folder name and colour", () => {
    expect(check({ colours: {} }).faults.join()).toContain("colours");
    expect(check({ interface: 2 }).faults.join()).toContain("sample: layout.json: interface");
    expect(check({ id: "other" }).faults).toEqual([
      "sample: layout.json: id is other, the folder sample",
    ]);
    expect(check({ colors: { ink: "red; }" } }).faults.join()).toContain("a colour is");
    expect(check({ images: { cellar: null } }).faults.join()).toContain("cellar");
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
    expect(faults(`@import "other.css";`)).toEqual(["@import is not allowed"]);
    expect(faults(`@keyframes bob { to { opacity: 0; } }`)[0]).toContain("okf-sample-");
    expect(faults(`${SCOPE} { .okf-tile { color: red; } }`)[0]).toContain("inside another");
    expect(faults(`${SCOPE} {`)[0]).toContain("does not parse");
  });
});
