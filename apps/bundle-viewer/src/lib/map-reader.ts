import { type MapRow, mapTree } from "@okfmono/okf-index/maps";
import type { TreeNode } from "@okfmono/okf-index/read";
import type { BundleView } from "@okfmono/okf-index/view";
import type { ReaderEntry } from "./reader-entries";

/**
 * The outline of a map for the reader (`/bundles/<slug>/reader/<map>`): every
 * entry with the level of its heading and an ID of its own. The title of the
 * map is the first level, so its entries begin at the second, and the headings
 * inside a concept follow below the one of its entry.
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
    nodes.map((n) => ({
      id: idOf(n),
      title: n.title,
      level: n.depth + 2,
      pageId: n.pageId && view.byId.has(n.pageId) ? n.pageId : null,
      children: build(n.children),
    }));
  return build(mapTree(view.bundle.slug, map.pageId));
}
