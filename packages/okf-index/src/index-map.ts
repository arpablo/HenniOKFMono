import { type MapEntry, readListing } from "@okfmono/okf/maps";
import { dirOf } from "@okfmono/okf/resolve";
import type { PageRow, TreeNode } from "./read.ts";
import { type BundleView, treeSequence } from "./view.ts";

/**
 * The map an `index.md` would be: what it lists, below its headings and in
 * its order, with every index it links resolved in the same way, down to the
 * last. No file holds this map; it is made when it is asked for.
 *
 * Each page stands once, at its first place. A link up to the index of a folder
 * above is the way back and is left out, or a chapter would take in its whole
 * bundle. A folder without `index.md` gives its pages in the order of the
 * outline. Two kinds of pages are left out: a map, which orders the same pages
 * once more, and a `log.md`. A single heading over all that is left of an index
 * says nothing about its parts and goes as well.
 */
export function indexTree(
  view: BundleView,
  index: PageRow,
  /** The text of a page, or null when it cannot be read. */
  bodyOf: (page: PageRow) => string | null,
): TreeNode[] {
  const seen = new Set([index.pageId]);
  const seenDirs = new Set<string>();
  const below = new Map<string | null, typeof view.outline>();
  for (const n of view.outline) below.set(n.parent, [...(below.get(n.parent) ?? []), n]);
  let count = 0;

  const node = (title: string, pageId: string | null, depth: number, parent: string | null) => {
    const position = count++;
    const id = `${index.pageId}/${position}`;
    return { id, position, parent, depth, title, pageId, children: [] as TreeNode[] };
  };

  const listed = (page: PageRow, depth: number, parent: string | null): TreeNode[] => {
    const body = bodyOf(page);
    if (body === null) return [];
    let list = entries(page, readListing({ file: page.file, body }, view.files), depth, parent);
    while (list.length === 1 && list[0].pageId === null)
      list = raised(list[0].children, parent);
    return list;
  };

  /** A page at its first place, an index with what it lists; null when it does not stand here. */
  const pageNode = (page: PageRow, title: string, depth: number, parent: string | null) => {
    if (page.kind === "log" || page.extension === "map" || seen.has(page.pageId)) return null;
    seen.add(page.pageId);
    const n = node(title, page.pageId, depth, parent);
    if (page.kind === "index") n.children = listed(page, depth + 1, n.id);
    return n;
  };

  const folder = (dir: string, depth: number, parent: string | null): TreeNode[] => {
    if (seenDirs.has(dir)) return [];
    seenDirs.add(dir);
    return (below.get(`${dir}/`) ?? []).flatMap((o) => {
      const page = o.pageId ? view.byId.get(o.pageId) : undefined;
      if (page) return pageNode(page, o.title, depth, parent) ?? [];
      const n = node(o.title, null, depth, parent);
      n.children = folder(o.id.slice(0, -1), depth + 1, n.id);
      return n.children.length > 0 ? [n] : [];
    });
  };

  const entries = (
    from: PageRow,
    list: MapEntry[],
    depth: number,
    parent: string | null,
  ): TreeNode[] =>
    list.flatMap((e) => {
      const page = e.file ? view.byFile.get(e.file) : undefined;
      if (e.file) {
        const n = page && !isAbove(page, from) ? pageNode(page, e.title, depth, parent) : null;
        // What is nested below a page that does not stand here moves up to its place.
        if (!n) return entries(from, e.children, depth, parent);
        n.children.push(...entries(from, e.children, depth + 1, n.id));
        return [n];
      }
      const n = node(e.title, null, depth, parent);
      if (e.dir !== null) n.children = folder(e.dir, depth + 1, n.id);
      n.children.push(...entries(from, e.children, depth + 1, n.id));
      return n.children.length > 0 ? [n] : [];
    });

  const tree = listed(index, 0, null);
  return treeSequence(tree).length > 0 ? tree : [];
}

/** Whether a page is the index of a folder that holds the folder of another page. */
function isAbove(page: PageRow, other: PageRow): boolean {
  if (page.kind !== "index") return false;
  const dir = dirOf(page.file);
  const below = dirOf(other.file);
  return dir !== below && (dir === "" || below.startsWith(`${dir}/`));
}

/** Nodes one level higher, below another parent. */
function raised(nodes: TreeNode[], parent: string | null): TreeNode[] {
  return nodes.map((n) => ({
    ...n,
    parent,
    depth: n.depth - 1,
    children: raised(n.children, n.id),
  }));
}
