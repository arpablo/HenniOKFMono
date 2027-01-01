import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleFindings, countPageFindings } from "@okfmono/okf-index/findings";
import {
  getBundle,
  listPageBriefs,
  listBundles,
  openIndex,
  pageByRoute,
} from "@okfmono/okf-index/read";
import { countHits, pageHits, rankable, search, suggestions } from "@okfmono/okf-index/search";
import { tagCloud } from "@okfmono/okf-index/tags";
import { bundleView, pageNavigation } from "@okfmono/okf-index/view";
import { cleanUp, setIndex, tempDir } from "../test-support/helpers";
import {
  COMMON,
  RARE,
  TYPE,
  writeSyntheticBundle,
  writeSyntheticLibrary,
} from "../test-support/synthetic-library.mjs";

/**
 * What an operation costs in a large bundle, counted and not timed: the
 * statements it runs must not grow with the pages. A count is the same on
 * every machine; times are taken by `npm run load`.
 */

const SMALL = 80;
const LARGE = 400;
const NOW = new Date("2026-06-15T12:00:00Z");

function library(pages: number) {
  const dir = tempDir("load");
  const root = path.join(dir, "large");
  const found = writeSyntheticBundle(root, pages);
  const restore = setIndex(dir, { large: root });
  buildIndex(
    [
      {
        name: "large",
        directory: "large",
        root,
        source: "",
        location: "large",
        commit: null,
        rank: 0,
      },
    ],
    path.join(dir, "index.sqlite"),
  );
  return { found, restore };
}

/** The statements of `work` on the open index: how many ran, by any method. */
function statements(work: () => void): number {
  const db = openIndex()!;
  const prepare = db.prepare.bind(db);
  let runs = 0;
  const spy = vi.spyOn(db, "prepare").mockImplementation(((sql: string) => {
    const statement = prepare(sql);
    for (const method of ["get", "all", "iterate"] as const) {
      const run = statement[method].bind(statement) as (...args: unknown[]) => unknown;
      statement[method] = ((...args: unknown[]) => {
        runs++;
        return run(...args);
      }) as never;
    }
    return statement;
  }) as typeof db.prepare);
  try {
    work();
  } finally {
    spy.mockRestore();
  }
  return runs;
}

const OPERATIONS: Record<string, () => void> = {
  "a search for a word on every page": () => search(COMMON, {}, 20, 0, NOW),
  "a search that takes any of the words": () =>
    search(`${COMMON} nowhere`, {}, 20, 0, NOW, { anyWord: true }),
  "a search with a facet": () => search(COMMON, { type: TYPE }, 20, 0, NOW),
  "a search under a tag": () => search(COMMON, { tags: ["all"] }, 20, 0, NOW),
  "what a ranking by meaning may choose": () => {
    const may = rankable({ tags: ["all"], type: TYPE, current: true }, NOW);
    for (const p of listPageBriefs("large")) may("large", p.pageId);
  },
  "the hits of a ranking by meaning": () =>
    pageHits(
      listPageBriefs("large")
        .slice(0, 20)
        .map((p) => ({ bundle: "large", pageId: p.pageId, start: 0 })),
      NOW,
    ),
  "the tags of the library": () => tagCloud(),
  "a later page of the hits": () => search(COMMON, {}, 20, 40, NOW),
  "a count for a wider search": () => countHits(COMMON, {}, NOW),
  "the suggestions of the search field": () => suggestions("page"),
  "the list of bundles": () => listBundles(),
  "the findings of a bundle": () => bundleFindings("large", NOW),
  "the view of a page": () => {
    const page = pageByRoute("large", "chapter-1/page-50")!;
    const view = bundleView(getBundle("large")!);
    pageNavigation(view, page.pageId);
    countPageFindings(page, NOW);
  },
};

describe("a large bundle", () => {
  let restore = () => {};
  afterEach(() => restore());
  afterAll(cleanUp);

  it("costs as many statements as a small one", () => {
    const counted = [SMALL, LARGE].map((pages) => {
      const built = library(pages);
      restore = built.restore;
      const runs = Object.entries(OPERATIONS).map(([name, work]) => [name, statements(work)]);
      restore();
      return Object.fromEntries(runs) as Record<string, number>;
    });
    expect(Object.values(counted[0]).every((n) => n > 0)).toBe(true);
    expect(counted[1]).toEqual(counted[0]);
  });

  it("finds every page that holds the word and returns only the hits asked for", () => {
    const built = library(LARGE);
    restore = built.restore;
    const common = search(COMMON, {}, 20, 0, NOW)!;
    expect(common.total).toBe(built.found.common);
    expect(common.hits).toHaveLength(20);
    expect(search(RARE, {}, 20, 0, NOW)!.total).toBe(built.found.rare);
    expect(search(COMMON, { type: TYPE }, 20, 0, NOW)!.total).toBe(built.found.typed);
    expect(built.found.rare).toBeGreaterThan(0);
  });
});

describe("the synthetic library", () => {
  afterAll(cleanUp);

  it("has exactly the pages asked for, split over bundles, the same every time", () => {
    const markdown = (dir: string) =>
      fs
        .readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".md"))
        .sort();
    const [one, two] = [tempDir("synthetic"), tempDir("synthetic")];
    const made = writeSyntheticLibrary(one, 103);
    writeSyntheticLibrary(two, 103);
    const files = markdown(one);
    expect(files).toHaveLength(103);
    expect(made.bundles).toHaveLength(1);
    for (const f of files) {
      expect(fs.readFileSync(path.join(one, f), "utf8")).toBe(
        fs.readFileSync(path.join(two, f), "utf8"),
      );
    }
    expect(() => writeSyntheticBundle(path.join(one, "more"), 5001)).toThrow("5000");
  });
});
