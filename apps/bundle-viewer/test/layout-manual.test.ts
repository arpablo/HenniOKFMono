import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { checkLayouts } from "../scripts/layout-check";

/**
 * The layouts that `manuals/enhance-okf-viewer` teaches, put together from
 * the code its chapters quote. A reader who copies them gets a layout that
 * keeps the contract.
 */

const APP = path.resolve(import.meta.dirname, "..");
const SECTION = path.resolve(
  APP,
  "../../manuals/enhance-okf-viewer/create-an-individual-layout",
);
const STANDARD = path.join(APP, "layouts", "okf");

afterEach(() => cleanUp());

/** The blocks of one language in a chapter, in their order. */
function blocks(chapter: string, language: string): string[] {
  const text = fs.readFileSync(path.join(SECTION, chapter), "utf8").replaceAll("\r\n", "\n");
  const found = text.matchAll(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)^\`\`\`$`, "gm"));
  return [...found].map((match) => match[1]!);
}

/** The faults of one layout beside the standard. */
function faultsOf(id: string, files: Record<string, string | Buffer>): string[] {
  const directory = tempDir("layout-manual");
  fs.cpSync(STANDARD, path.join(directory, "okf"), { recursive: true });
  fs.mkdirSync(path.join(directory, id, "images"), { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(directory, id, name), content);
  }
  return checkLayouts(directory).faults;
}

it("Harbour keeps the contract after its values and after its last step", () => {
  const [values, ...additions] = blocks("by-hand.md", "json");
  const [sheet] = blocks("by-hand.md", "css");
  const [mark] = blocks("by-hand.md", "svg");
  expect(additions).toHaveLength(2);
  expect(faultsOf("harbour", { "layout.json": values! })).toEqual([]);

  // The later steps add keys to the first block.
  const whole = Object.assign(
    JSON.parse(values!),
    ...additions.map((keys) => JSON.parse(`{${keys}}`)),
  );
  expect(
    faultsOf("harbour", {
      "layout.json": JSON.stringify(whole),
      "layout.css": sheet!,
      "images/mark.svg": mark!,
    }),
  ).toEqual([]);
});

it("Harbour with the paler accent has the faults the chapter quotes", () => {
  const paler = blocks("by-hand.md", "json")[0]!.replace(
    '"accent": "#0b6478"',
    '"accent": "#5fa8b8"',
  );
  const quoted = blocks("by-hand.md", "text").at(-1)!.trim().split("\n");
  expect(faultsOf("harbour", { "layout.json": paler })).toEqual(quoted);
});

it("Greenhouse keeps the contract", () => {
  const [manifest] = blocks("with-ai.md", "json");
  const [sheet] = blocks("with-ai.md", "css");
  const { images } = JSON.parse(manifest!) as { images: Record<string, { file: string }> };
  // Its pictures do not lie in the repository; any picture stands in for them.
  const picture = fs.readFileSync(path.join(STANDARD, "images", "folder.webp"));
  const pictures = Object.values(images).map(({ file }) => [`images/${file}`, picture]);
  expect(
    faultsOf("greenhouse", {
      "layout.json": manifest!,
      "layout.css": sheet!,
      ...Object.fromEntries(pictures),
    }),
  ).toEqual([]);
});
