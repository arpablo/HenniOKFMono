import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { pluginsRoute } from "@okfmono/okf-next/plugins-route";
import { loadPlugins } from "../../../lib/plugins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /plugins/<file>: the plugins made from the skills of the bundles.
 * `marketplace.json` for Claude Code, `marketplace.zip` for Codex,
 * `<plugin>.zip` for one plugin, `install.md` for an agent. Open.
 */
export const { GET } = scopedRoute(pluginsRoute({ load: loadPlugins }));
