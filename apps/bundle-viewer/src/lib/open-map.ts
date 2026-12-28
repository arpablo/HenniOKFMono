import { cache } from "react";
import { mapByRoute, mapTree } from "@okfmono/okf-index/maps";
import { getPage } from "@okfmono/okf-index/read";
import { readAlong } from "@okfmono/okf-index/view";
import { mapQuery } from "./addresses";
import { featureActive } from "./extensions";
import { bundleOf, loadLibrary } from "./load";
import { readerEntries } from "./map-reader";
import { flatEntries } from "./reader-entries";
import { prepareReading } from "./reading";

/**
 * A map as its reader needs it, read once per request and only as far as the
 * visitor may see: null when there is no such bundle or map, or while the
 * admin has the reader switched off. Every address of
 * a page the map holds keeps the map.
 */
export const openMap = cache(async (slug: string, route: string) => {
  if (!featureActive("reader")) return null;
  const loaded = await loadLibrary();
  const bundle = bundleOf(loaded, slug);
  const map = bundle ? mapByRoute(bundle.slug, route) : null;
  const page = map && bundle ? getPage(bundle.slug, map.pageId) : null;
  if (!bundle || !map || !page) return null;
  const whole = prepareReading(bundle, page);
  const view = readAlong(whole.view, mapTree(bundle.slug, map.pageId), mapQuery(map.route));
  const entries = readerEntries(view, map);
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
  return { loaded, bundle, map, page, reading, entries, anchors };
});
