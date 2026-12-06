import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { getBundle } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleView } from "@okfmono/okf-index/view";
import { importInto } from "@okfmono/okf-knowledge-base/import";
import {
  hrefUnder,
  mapFor,
  mapToc,
  mapsWith,
  readMaps,
  variantsOf,
  withMap,
} from "@okfmono/okf-knowledge-base/maps";
import { cleanUp, setIndex, tempDir, writeFiles } from "../../../test-support/helpers";

/**
 * Reading a knowledge base bundle through its maps: two bundles share
 * "Cleaning" and a hint whose link resolves differently per bundle. The
 * import writes the knowledge base bundle, the index is built from it, and
 * the maps are read from the index.
 */

const CLEANING = "---\ntype: Task\ntitle: Cleaning\n---\n\nWipe the lamp with a dry cloth.\n";
const HINT = "---\ntype: Concept\ntitle: Hint\n---\n\nSee [mounting](care/mounting.md).\n";

function lamp(title: string, screws: number) {
  return {
    "index.md": `---\nokf_version: "0.3"\ntitle: ${title}\n---\n\n* [Hint](hint.md)\n* [Care](care/index.md)\n`,
    "hint.md": HINT,
    "care/index.md": "# Care\n\n* [Mounting](mounting.md)\n* [Cleaning](cleaning.md)\n",
    "care/mounting.md": `---\ntype: Task\ntitle: Mounting\n---\n\nFix the lamp with ${screws} screws.\n`,
    "care/cleaning.md": CLEANING,
  };
}

const mapType = (t: string) => ({ folder: t.toLowerCase(), name: t });

describe("reading a knowledge base bundle through a map", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("kb-maps");
    const desk = writeFiles(path.join(dir, "desk"), lamp("Desk lamp", 2));
    const wall = writeFiles(path.join(dir, "wall"), lamp("Wall lamp", 4));
    const kb = path.join(dir, "knowledge-base");
    fs.mkdirSync(kb);
    importInto(kb, desk, { slug: "desk", mapType });
    importInto(kb, wall, { slug: "wall", mapType });
    restore = setIndex(dir, { "knowledge-base": kb });
    buildIndex(
      [
        {
          name: "knowledge-base",
          directory: "knowledge-base",
          root: kb,
          source: "",
          location: "knowledge-base",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  const view = () => bundleView(getBundle("knowledge-base")!);
  const page = (file: string) => view().byFile.get(file)!;

  it("reads the maps with their order and sections", () => {
    const v = view();
    const maps = readMaps(v);
    expect(maps.map((m) => [m.name, m.page.title])).toEqual([
      ["desk", "Desk lamp"],
      ["wall", "Wall lamp"],
    ]);
    const files = (ids: string[]) => ids.map((id) => v.byId.get(id)!.file);
    expect(files(maps[0].order)).toEqual([
      "concept/hint.md",
      "task/mounting-desk.md",
      "task/cleaning.md",
    ]);
    expect(files(maps[1].order)).toEqual([
      "concept/hint-wall.md",
      "task/mounting-wall.md",
      "task/cleaning.md",
    ]);
    expect(maps[0].trail.get(page("task/cleaning.md").pageId)).toEqual(["Care"]);
    expect(maps[0].trail.get(page("concept/hint.md").pageId)).toEqual([]);
  });

  it("names the map of a page only when the map holds it; there is no default", () => {
    const v = view();
    const maps = readMaps(v);
    const cleaning = page("task/cleaning.md");
    expect(mapFor(maps, cleaning, null)).toBeNull();
    expect(mapFor(maps, cleaning, "wall")?.name).toBe("wall");
    expect(mapFor(maps, cleaning, "nothing")).toBeNull();
    expect(mapFor(maps, page("task/mounting-desk.md"), "wall")).toBeNull();
    expect(mapFor(maps, page("map/desk.md"), null)?.name).toBe("desk");
    expect(mapsWith(maps, cleaning.pageId).map((m) => m.name)).toEqual(["desk", "wall"]);
    expect(hrefUnder(v, maps[1], cleaning)).toBe("/read/knowledge-base/task/cleaning?map=wall");
    expect(hrefUnder(v, maps[1], page("task/mounting-desk.md"))).toBe(
      "/read/knowledge-base/task/mounting-desk",
    );
    expect(withMap("/read/x/y#top", "a b")).toBe("/read/x/y?map=a%20b#top");
    expect(variantsOf(v, page("concept/hint.md")).map((p) => p.file)).toEqual([
      "concept/hint-wall.md",
    ]);
  });

  it("the table of contents of a map follows its list, the active page marked", () => {
    const v = view();
    const [desk] = readMaps(v);
    const toc = JSON.stringify(mapToc(v, desk, page("task/cleaning.md").pageId));
    expect(toc).toContain('"title":"Care"');
    expect(toc).toMatch(/"text":"Cleaning","href":"[^"]+map=desk","active":true/);
  });

  it("the search shows one hit per information object, with its variants", () => {
    const result = search("mounting", { bundle: "knowledge-base" })!;
    const hint = result.hits.filter((h) => h.title === "Hint");
    expect(hint).toHaveLength(1);
    expect(hint[0].variants).toHaveLength(1);
    expect([hint[0].href, hint[0].variants[0].href].sort()).toEqual([
      "/read/knowledge-base/concept/hint",
      "/read/knowledge-base/concept/hint-wall",
    ]);
    // Two information objects with the same title stay two hits.
    expect(result.hits.filter((h) => h.title === "Mounting")).toHaveLength(2);
  });
});
