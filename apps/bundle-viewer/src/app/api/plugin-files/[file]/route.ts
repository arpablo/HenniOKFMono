import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { publishedDownload } from "../../../../lib/published-plugins";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /plugins/<file>, reached through the rewrite of the proxy: the
 * approved plugins. `marketplace.json` for Claude Code, `marketplace.zip`
 * for Codex, `<plugin>.zip` for one plugin, `install.md` for an agent. Open.
 */
async function get(request: Request, context: { params: Promise<{ file: string }> }) {
  return publishedDownload(request, await context.params);
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
