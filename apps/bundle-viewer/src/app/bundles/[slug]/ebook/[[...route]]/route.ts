import { DESKTOP_ORIGIN, isDesktop } from "@okfmono/okf-next/instance";
import { decodeSegments } from "@okfmono/okf/addresses";
import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { baseAddress } from "@okfmono/okf-next/contract";
import { mapEbook } from "../../../../../components/map-ebook";
import { getTexts } from "../../../../../i18n/server";
import { bookDisposition } from "../../../../../lib/epub";
import { featureActive } from "../../../../../lib/extensions";
import { openMap } from "../../../../../lib/open-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string; route?: string[] }> };

/**
 * GET /bundles/<slug>/ebook/<map>: the map as an e-book (EPUB), made at the
 * request from what the visitor may see. 404 while the feature `ebook`, the
 * reader or the extension `maps` is off, and for a page that is no map.
 */
async function get(request: Request, { params }: Params): Promise<Response> {
  const { slug, route } = await params;
  const open = featureActive("ebook")
    ? await openMap(decodeURIComponent(slug), decodeSegments(route ?? []))
    : null;
  if (!open) {
    return new Response("Not found.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  const { locale, t } = await getTexts();
  const data = mapEbook(open, {
    origin: isDesktop() ? DESKTOP_ORIGIN : baseAddress(request),
    locale,
    t,
    now: new Date(),
  });
  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": "application/epub+zip",
      "content-length": String(data.length),
      "content-disposition": bookDisposition(open.map.title),
      // It holds what this visitor may see.
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
      "x-content-type-options": "nosniff",
    },
  });
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
