import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { indexTree } from "@okfmono/okf-index/index-map";
import { type TreeNode, getBundle, pageByRoute, readPageSource } from "@okfmono/okf-index/read";
import { type BundleView, bundleView } from "@okfmono/okf-index/view";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/** The map an `index.md` makes of what it lists, with every index below it. */

const page = (title: string, body = "Text.", type = "Note") =>
  `---\ntype: ${type}\ntitle: ${title}\n---\n\n${body}\n`;

const FILES = {
  "index.md": [
    "# Shop",
    "See [the tour](tour.md) and [Two](guide/two.md).",
    "# Tours\n\n* [Tour](tour.md)",
    "# Pages\n\n* [Last first](z.md)\n* [Guide](guide/index.md)\n* [Plain](plain/)\n* [Two again](guide/two.md)\n  * [Below](below.md)",
    "# About\n\n* [Log](log.md)",
  ].join("\n\n"),
  "z.md": page("Z"),
  "below.md": page("Below"),
  "unlisted.md": page("Unlisted"),
  "log.md": "# Log\n",
  "tour.md": page("Tour", "* [Z](z.md)", "OKF-Map"),
  "guide/index.md":
    "# Guide\n\n## Basics\n\n* [Two](two.md)\n* [Back](../index.md)\n\n## More\n\n* [Deep](deep/index.md)\n",
  "guide/two.md": page("Two"),
  "guide/deep/index.md": "# Deep\n\n* [Guide](../index.md)\n* [End](end.md)\n",
  "guide/deep/end.md": page("End"),
  // Folders without an index: their pages follow the outline.
  "plain/b.md": page("B"),
  "plain/a.md": page("A"),
  "plain/inner/c.md": page("C"),
  "maps/index.md": "# Maps\n\n* [Tour](../tour.md)\n",
  "text/index.md": "# Text\n\nRead [Z](../z.md), then [Below](../below.md).\n",
};

describe("the map an index makes", () => {
  let restore: () => void;
  let view: BundleView;
  beforeAll(() => {
    const dir = tempDir("index-map");
    const root = makeBundle(FILES, "shop");
    restore = setIndex(dir, { shop: root });
    buildIndex(
      [
        {
          name: "shop",
          directory: "local/shop",
          root,
          source: "",
          location: "shop",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
    view = bundleView(getBundle("shop")!);
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  const make = (route: string) =>
    indexTree(
      view,
      pageByRoute("shop", route)!,
      (p) => readPageSource(view.bundle, p)?.body ?? null,
    );
  const flat = (tree: TreeNode[]): TreeNode[] => tree.flatMap((n) => [n, ...flat(n.children)]);
  const lines = (route: string) =>
    flat(make(route)).map((n) => `${"  ".repeat(n.depth)}${n.title}${n.pageId ? "" : ":"}`);

  it("resolves every index below it, each page once, without maps and the log", () => {
    expect(lines("")).toEqual([
      "Last first",
      "Guide",
      "  Basics:",
      "    Two",
      "  More:",
      "    Deep",
      "      End",
      "Plain:",
      "  A",
      "  B",
      "  inner:",
      "    C",
      "Below",
    ]);
  });

  it("gives every entry an ID, its parent and a place in the order", () => {
    const nodes = flat(make(""));
    expect(new Set(nodes.map((n) => n.id)).size).toBe(nodes.length);
    const positions = nodes.map((n) => n.position);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const n of nodes) {
      expect(n.depth).toBe(n.parent ? byId.get(n.parent)!.depth + 1 : 0);
      for (const c of n.children) expect(c.parent).toBe(n.id);
    }
  });

  it("begins at any index, also one that links its pages in its text", () => {
    expect(lines("guide")).toEqual(["Basics:", "  Two", "More:", "  Deep", "    End"]);
    // The link up to the index above is the way back, not a part.
    expect(lines("guide/deep")).toEqual(["End"]);
    expect(lines("text")).toEqual(["Z", "Below"]);
  });

  it("has nothing for an index that lists only maps", () => {
    expect(make("maps")).toEqual([]);
  });
});
