import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleFindings, countPageFindings } from "@okfmono/okf-index/findings";
import { listPages, pageByRoute } from "@okfmono/okf-index/read";
import { type BundleScope, configureScope } from "@okfmono/okf-index/scope";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/** The number of findings of one page, against the whole list of its bundle. */

const DUE = "2027-01-01T00:00:00Z";
const page = (title: string, more = "", body = "Text.") =>
  `---\ntype: Note\ntitle: ${title}\n${more}---\n\n${body}\n`;

const FILES = {
  "index.md": "# Shop\n\n* [Due](due.md)\n* [Gone](gone.md)\n",
  "due.md": page("Due", `stale_after: ${DUE}\n`),
  "both.md": page("Both", `stale_after: ${DUE}\n`, "[One](no.md) and [two](nowhere.md)."),
  "malformed.md": page("Malformed", "stale_after: soon\n"),
  "clean.md": page("Clean"),
};

describe("the findings of one page", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("page-findings");
    const roots = { shop: makeBundle(FILES, "shop"), twin: makeBundle(FILES, "twin") };
    restore = setIndex(dir, roots);
    buildIndex(
      Object.entries(roots).map(([name, root]) => ({
        name,
        directory: `local/${name}`,
        root,
        source: "",
        location: name,
        commit: null,
        rank: 0,
      })),
      path.join(dir, "index.sqlite"),
    );
  });
  afterEach(() => configureScope(null));
  afterAll(() => {
    restore();
    cleanUp();
  });

  const due = Date.parse(DUE);
  it.each([
    ["just before the date of review", due - 1],
    ["on it", due],
    ["just after it", due + 1],
  ])("are as many as the list of the bundle has for its file, %s", (_, ms) => {
    const now = new Date(ms);
    const all = bundleFindings("shop", now);
    for (const p of listPages("shop")) {
      expect(countPageFindings(p, now), p.file).toBe(
        all.filter((f) => f.file === p.file).length,
      );
    }
  });

  it("count `stale` from the date on, beside the stored ones", () => {
    const count = (route: string, ms: number) =>
      countPageFindings(pageByRoute("shop", route)!, new Date(ms));
    expect(count("due", due - 1)).toBe(0);
    expect(count("due", due)).toBe(1);
    const stored = count("both", due - 1);
    expect(stored).toBeGreaterThanOrEqual(2);
    expect(count("both", due)).toBe(stored + 1);
    expect(count("malformed", due - 1)).toBeGreaterThan(0);
    expect(count("malformed", due + 1)).toBe(count("malformed", due - 1));
    expect(count("clean", due + 1)).toBe(0);
  });

  it("are left out for a bundle the reader does not see", () => {
    const both = pageByRoute("shop", "both")!;
    const hide: BundleScope = (b) => b.slug !== "shop";
    configureScope(() => hide);
    expect(countPageFindings(both, new Date(due - 1))).toBe(0);
  });
});
