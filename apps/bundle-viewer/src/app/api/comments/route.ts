import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { pageByRoute } from "@okfmono/okf-index/read";
import { commentsRoute } from "@okfmono/okf-next/comments-route";
import { ensureInstance } from "../../../lib/instance";
import { bundleOf, loadLibrary } from "../../../lib/load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The comments of a page, and writing one; for an account that may comment. */
export const { GET, POST } = scopedRoute(
  commentsRoute(async (bundle, route) => {
    const loaded = await loadLibrary();
    return bundleOf(loaded, bundle) ? (pageByRoute(bundle, route)?.title ?? null) : null;
  }, ensureInstance),
);
