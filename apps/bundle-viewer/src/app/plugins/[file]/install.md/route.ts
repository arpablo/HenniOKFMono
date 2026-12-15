import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { pluginDocument } from "../../../../lib/published-plugins";
export const dynamic = "force-dynamic";
async function get(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  return pluginDocument((await params).file, "md");
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
