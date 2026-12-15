import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { publishedDownload } from "../../../../../lib/published-plugins";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function get(
  request: Request,
  { params }: { params: Promise<{ file: string; version: string; artifact: string }> },
) {
  return publishedDownload(request, await params);
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
