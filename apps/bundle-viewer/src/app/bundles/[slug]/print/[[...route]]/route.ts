import { DESKTOP_ORIGIN, isDesktop } from "@okfmono/okf-next/instance";
import { decodeSegments } from "@okfmono/okf/addresses";
import { can } from "@okfmono/okf-accounts/roles";
import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { baseAddress } from "@okfmono/okf-next/contract";
import { currentVisitor } from "@okfmono/okf-next/session";
import { cookies } from "next/headers";
import { mapBook } from "../../../../../components/map-ebook";
import { getTexts } from "../../../../../i18n/server";
import { PRINT_LAYOUT_PATH, readerAddress } from "../../../../../lib/addresses";
import { readConfig } from "../../../../../lib/config";
import { featureActive } from "../../../../../lib/extensions";
import { openMap } from "../../../../../lib/open-map";
import { readPrintDefault } from "../../../../../lib/print-default";
import { PRINT_CHOICE, printDocument, printPolicy } from "../../../../../lib/print-document";
import { readPrintLayout } from "../../../../../lib/print-layout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string; route?: string[] }> };

/**
 * GET /bundles/<slug>/print/<map>: the map laid out in pages, to print or to
 * save as a PDF, from what the visitor may see. The address chooses
 * the layout; without that the last choice of this browser counts, which
 * `print.js` keeps in a cookie, and then the default of the admin. 404 while the feature `pdf`, the reader or the extension `maps`
 * is off, and for a page that is no map.
 */
async function get(request: Request, { params }: Params): Promise<Response> {
  const { slug, route } = await params;
  const open = featureActive("pdf")
    ? await openMap(decodeURIComponent(slug), decodeSegments(route ?? []))
    : null;
  if (!open) {
    return new Response("Not found.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  const { locale, t } = await getTexts();
  const webImages = featureActive("web-images");
  const book = mapBook(open, {
    origin: isDesktop() ? DESKTOP_ORIGIN : baseAddress(request),
    locale,
    t,
    now: new Date(),
    webImages,
  });
  const asked = new URL(request.url).searchParams;
  const kept = (await cookies()).get(PRINT_CHOICE)?.value;
  const usual = readPrintDefault(readConfig());
  const visitor = await currentVisitor();
  const page = printDocument(book, {
    layout: readPrintLayout(asked.size > 0 ? asked : new URLSearchParams(kept), usual),
    usual,
    settings: can(visitor?.role, "extensions") ? PRINT_LAYOUT_PATH : null,
    back: readerAddress(open.bundle.slug, open.map.route),
    locale,
    t,
  });
  return new Response(page, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": printPolicy(webImages),
      // It holds what this visitor may see.
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
    },
  });
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
