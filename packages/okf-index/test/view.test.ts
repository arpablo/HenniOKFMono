import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleMaps, mapTree } from "@okfmono/okf-index/maps";
import {
  getBundle,
  openIndex,
  outlineTree,
  pageByRoute,
  sequence,
  trail,
  treeOf,
} from "@okfmono/okf-index/read";
import {
  type BundleView,
  bundleView,
  pageLink,
  pageNavigation,
  tableOfContents,
} from "@okfmono/okf-index/view";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The view of a bundle reads its outline once; the contents, the breadcrumb,
 * the position and the neighbours of a page come from what it read.
 */

const page = (title: string, more = "") =>
  `---\ntype: Note\ntitle: ${title}\n${more}---\n\nText.\n`;

const FILES = {
  "index.md": "# Shop\n\n* [Last first](z.md)\n* [Guide](guide/index.md)\n",
  "z.md": page("Last first"),
  "a.md": page("Unlisted"),
  "guide/index.md": "# Guide\n\n* [Two](two.md)\n* [One](one.md)\n",
  "guide/one.md": page("One"),
  "guide/two.md": page("Two"),
  // A folder without a page of its own, and one that holds only a folder.
  "plain/deep/page.md": page("Deep"),
  "map.md": `---\ntype: OKF-Map\ntitle: Tour\n---\n\n* [One](guide/one.md)\n* [Again](z.md)\n  * [One](guide/one.md)\n`,
};

describe("the view of a bundle", () => {
  let restore: () => void;
  let view: BundleView;
  beforeAll(() => {
    const dir = tempDir("view");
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

  it("holds the outline and the folders without a page of their own", () => {
    expect(treeOf(view.outline)).toEqual(outlineTree("shop"));
    expect(view.files.dirs).toEqual(new Set(["", "guide", "plain", "plain/deep"]));
  });

  it("gives every page the order and the way that the outline has", () => {
    const order = sequence("shop").map((s) => s.pageId);
    expect(order).toHaveLength(view.pages.length);
    for (const p of view.pages) {
      const nav = pageNavigation(view, p.pageId);
      const at = order.indexOf(p.pageId);
      expect(nav.position).toEqual({ number: at + 1, count: order.length });
      expect(nav.previous).toEqual(at > 0 ? pageLink(view, order[at - 1]) : null);
      expect(nav.next).toEqual(at + 1 < order.length ? pageLink(view, order[at + 1]) : null);
      expect(nav.trail).toEqual(
        trail("shop", p.pageId)
          .slice(0, -1)
          .map((n) => ({
            title: n.title,
            href: n.pageId ? (pageLink(view, n.pageId)?.href ?? null) : null,
          })),
      );
    }
    const deep = pageNavigation(view, pageByRoute("shop", "plain/deep/page")!.pageId);
    expect(deep.trail).toEqual([
      { title: "plain", href: null },
      { title: "deep", href: null },
    ]);
  });

  it("says nothing about a page the tree does not show", () => {
    expect(pageNavigation(view, "no-such-page")).toMatchObject({
      trail: [],
      previous: null,
      next: null,
      position: null,
    });
  });

  it("takes the first place of a page a map names twice, and keeps the query", () => {
    const tree = mapTree("shop", bundleMaps("shop")[0].pageId);
    const nav = pageNavigation(
      view,
      pageByRoute("shop", "guide/one")!.pageId,
      tree,
      "?map=map",
    );
    expect(nav.trail).toEqual([]);
    expect(nav.previous).toBeNull();
    expect(nav.position).toEqual({ number: 1, count: 2 });
    expect(nav.next?.href).toMatch(/z\?map=map$/);
  });

  it("reads the outline once for the contents and the navigation together", () => {
    const prepare = vi.spyOn(openIndex()!, "prepare");
    const fresh = bundleView(getBundle("shop")!);
    const tree = treeOf(fresh.outline);
    const id = pageByRoute("shop", "guide/one")!.pageId;
    pageNavigation(fresh, id, tree);
    tableOfContents(fresh, tree, id);
    const reads = prepare.mock.calls.filter(([sql]) => /\bFROM node\b/.test(sql));
    prepare.mockRestore();
    expect(reads).toHaveLength(1);
  });
});
