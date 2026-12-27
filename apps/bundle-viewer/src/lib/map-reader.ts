import { type MapRow, mapTree } from "@okfmono/okf-index/maps";
import type { TreeNode } from "@okfmono/okf-index/read";
import type { BundleView } from "@okfmono/okf-index/view";
import type { ReaderEntry } from "./reader-entries";

/**
 * The outline of a map for the reader (`/bundles/<slug>/reader/<map>`): every
 * entry with the level of its heading and an ID of its own. The title of the
 * map is the first level, so its entries begin at the second, and the headings
 * inside a concept follow below the one of its entry.
 *
 * An index page only lists what the outline shows already, so its text does
 * not open here: with entries below it it is their group, without any it is
 * left out, and so is a group that has nothing left.
 */
export function readerEntries(view: BundleView, map: MapRow): ReaderEntry[] {
  const given = new Set<string>();
  const idOf = (n: TreeNode): string => {
    const page = n.pageId ? view.byId.get(n.pageId) : undefined;
    // An ID holds no space.
    const base = page ? `entry-${page.route.replace(/\s+/g, "-") || "."}` : null;
    const id = base === null || given.has(base) ? `entry-${n.position}.` : base;
    given.add(id);
    return id;
  };
  const build = (nodes: TreeNode[]): ReaderEntry[] =>
    nodes.flatMap((n) => {
      const id = idOf(n);
      const page = n.pageId ? view.byId.get(n.pageId) : undefined;
      const children = build(n.children);
      const opens = page !== undefined && page.kind !== "index";
      if (!opens && children.length === 0) return [];
      return {
        id,
        title: n.title,
        level: n.depth + 2,
        pageId: opens ? page.pageId : null,
        leadsTo: page?.pageId ?? null,
        children,
      };
    });
  return build(mapTree(view.bundle.slug, map.pageId));
}
