import { pluginsRoute } from "@okfmono/okf-next/plugins-route";
import { loadPlugins } from "../../../../lib/plugins";

import { releaseMode } from "../../../../lib/release-store";
import { publishedDownload } from "../../../../lib/published-plugins";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /plugins/<file>: the plugins made from the skills of the bundles.
 * `marketplace.json` for Claude Code, `marketplace.zip` for Codex,
 * `<plugin>.zip` for one plugin, `install.md` for an agent. Open.
 */
const live = pluginsRoute({ load: loadPlugins });
export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  return releaseMode() === "legacy"
    ? live.GET(request, context)
    : publishedDownload(request, await context.params);
}
