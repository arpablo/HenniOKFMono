import { type MapRow, mapTree } from "@okfmono/okf-index/maps";
import { type BundleView, treeSequence } from "@okfmono/okf-index/view";
import { pageAddress } from "./addresses";

/**
 * The way into a map: it opens at its first page, with the map as the
 * contents. A map without pages opens its own page.
 */
export function mapEntry(view: BundleView, map: MapRow) {
  const slug = view.bundle.slug;
  const order = treeSequence(mapTree(slug, map.pageId));
  const start = order.map((id) => view.byId.get(id)).find((p) => p !== undefined);
  return {
    description: view.byId.get(map.pageId)?.description ?? null,
    pages: order.length,
    href: `${pageAddress(slug, start?.route ?? map.route)}?map=${encodeURIComponent(map.route)}`,
  };
}
