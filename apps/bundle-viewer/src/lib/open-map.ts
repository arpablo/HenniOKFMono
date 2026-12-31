import { cache } from "react";
import { indexTree } from "@okfmono/okf-index/index-map";
import { mapByRoute, mapTree } from "@okfmono/okf-index/maps";
import { getPage, pageByRoute } from "@okfmono/okf-index/read";
import { readAlong } from "@okfmono/okf-index/view";
import { mapQuery } from "./addresses";
import { featureActive } from "./extensions";
import { bundleOf, loadLibrary } from "./load";
import { readerEntries } from "./map-reader";
import { flatEntries } from "./reader-entries";
import { prepareReading } from "./reading";

/**
 * A map as its reader needs it, or an index page as the map it makes
 * (`indexTree`), read once per request and only as far as the visitor may
 * see: null when there is no such bundle, map or index, or while the admin has
 * the reader switched off. Every address of a page a map holds keeps the map.
 * An index is no choice of contents, so its addresses stay plain.
 */
export const openMap = cache(async (slug: string, route: string) => {
  if (!featureActive("reader")) return null;
  const loaded = await loadLibrary();
  const bundle = bundleOf(loaded, slug);
  if (!bundle) return null;
  const mapRow = mapByRoute(bundle.slug, route);
  const page = mapRow ? getPage(bundle.slug, mapRow.pageId) : pageByRoute(bundle.slug, route);
  if (!page || (!mapRow && page.kind !== "index")) return null;
  const map = mapRow ?? { pageId: page.pageId, route: page.route, title: page.title };
  const whole = prepareReading(bundle, page);
  const tree = mapRow
    ? mapTree(bundle.slug, map.pageId)
    : indexTree(whole.view, page, (p) => whole.sourceOf(p)?.body ?? null);
  const view = mapRow ? readAlong(whole.view, tree, mapQuery(map.route)) : whole.view;
  const entries = readerEntries(view, tree);
  const anchors = new Map<string, string>();
  for (const e of flatEntries(entries)) {
    const file = e.leadsTo ? view.byId.get(e.leadsTo)?.file : undefined;
    if (file !== undefined && !anchors.has(file)) anchors.set(file, e.id);
  }
  const reading = {
    ...whole,
    view,
    viewOf: (other: string) => (other === bundle.slug ? view : whole.viewOf(other)),
  };
  return { loaded, bundle, map, isIndex: !mapRow, tree, page, reading, entries, anchors };
});
