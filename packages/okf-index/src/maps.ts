import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { type TreeNode, extensionOn, openIndex } from "./read.ts";

/**
 * The maps of the bundles in the index: the concepts of the type `OKF-Map`
 * and their structure. The maps are read by `@okfmono/okf/maps`; this module
 * only reads what the build stored. While the extension `maps` is off, a
 * bundle has no maps.
 */

const MAP_TYPE = EXTENSION_TYPES.map.toLowerCase();

/** A map of a bundle: a concept of the type `OKF-Map`. */
export type MapRow = { pageId: string; route: string; title: string };

/** The maps of a bundle, by title. */
export function bundleMaps(slug: string): MapRow[] {
  if (!extensionOn("maps")) return [];
  return (openIndex()
    ?.prepare(
      `SELECT page_id AS pageId, route, title FROM page
       WHERE bundle = ? AND kind = 'concept' AND lower(trim(type)) = ? ORDER BY title COLLATE NOCASE, route`,
    )
    .all(slug, MAP_TYPE) ?? []) as MapRow[];
}

/** The map of a bundle at a route, or null when the page there is no map. */
export function mapByRoute(slug: string, route: string): MapRow | null {
  if (!extensionOn("maps")) return null;
  return (
    (openIndex()
      ?.prepare(
        `SELECT page_id AS pageId, route, title FROM page
         WHERE bundle = ? AND route = ? AND kind = 'concept' AND lower(trim(type)) = ?`,
      )
      .get(slug, route, MAP_TYPE) as MapRow | undefined) ?? null
  );
}

type RawEntry = {
  map_page: string;
  id: number;
  parent: number | null;
  title: string;
  page_id: string | null;
};

/**
 * The structure of a map as a tree in the shape of the outline, so that the
 * table of contents and the navigation can show it in place of the folders.
 * An entry that links another map stands for that map's structure, which
 * is taken in once: a map already on the way is not followed again.
 */
export function mapTree(slug: string, mapPageId: string): TreeNode[] {
  const db = openIndex();
  if (!db) return [];
  const rows = db
    .prepare(
      "SELECT map_page, id, parent, title, page_id FROM map_entry WHERE bundle = ? ORDER BY map_page, id",
    )
    .all(slug) as RawEntry[];
  const byMap = new Map<string, RawEntry[]>();
  for (const r of rows) byMap.set(r.map_page, [...(byMap.get(r.map_page) ?? []), r]);
  let position = 0;
  const build = (
    map: string,
    parent: number | null,
    parentId: string | null,
    depth: number,
    way: Set<string>,
    prefix: string = parentId ?? map,
  ): TreeNode[] =>
    (byMap.get(map) ?? [])
      .filter((r) => r.parent === parent)
      .map((r) => {
        const id = `${prefix}/${r.id}`;
        const node: TreeNode = {
          id,
          position: position++,
          parent: parentId,
          depth,
          title: r.title,
          pageId: r.page_id,
          children: build(map, r.id, id, depth + 1, way),
        };
        // A linked map lends its structure, below its own entry. Its entries
        // carry its page in their id, apart from the entries nested here.
        if (r.page_id && byMap.has(r.page_id) && !way.has(r.page_id)) {
          node.children.push(
            ...build(
              r.page_id,
              null,
              id,
              depth + 1,
              new Set([...way, r.page_id]),
              `${id}/${r.page_id}`,
            ),
          );
        }
        return node;
      });
  return build(mapPageId, null, null, 0, new Set([mapPageId]));
}
