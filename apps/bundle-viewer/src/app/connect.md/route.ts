import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { baseAddress } from "@okfmono/okf-next/contract";
import { mcpPublic } from "@okfmono/okf-next/mcp-public";
import { en } from "../../i18n/en";
import { connectGuide, connectPrompt } from "../../lib/connect-guide";
import { readExtensionsNow } from "../../lib/extensions";
import { publishedSkillsUrl } from "../../lib/published-skills";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /connect.md: how a language model adds the MCP server and takes the skills. Open. */
async function get(request: Request): Promise<Response> {
  const base = baseAddress(request);
  const guide = connectGuide({
    base,
    prompt: connectPrompt(en.welcome.connect.prompt, base),
    checkPrompt: connectPrompt(en.welcome.connect.checkPrompt, base),
    keyless: mcpPublic(),
    plugins: readExtensionsNow().has("skills") ? publishedSkillsUrl() : null,
  });
  return new Response(guide, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}

/** Run with the bundles the account of the request may see, as the plugins are. */
export const { GET } = scopedRoute({ GET: get });
