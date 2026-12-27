import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { readConfig } from "../../lib/config";
import { pathHider } from "../../lib/findings";
import { currentLibrary } from "../../lib/library";
import { featureActive } from "../../lib/extensions";
import { ensureInstance } from "../../lib/instance";
import { publishedSkills, publishedSkillsUrl } from "../../lib/published-skills";
import { relatedRows } from "../../lib/related";
import { mcpSemantic } from "../../lib/semantic";

export const dynamic = "force-dynamic";

/**
 * The MCP endpoint for agents: POST only, the protocol 2026-07-28 with the
 * skills and the revisions of 2025 without a session; the API key of an
 * account with the role agent in `Authorization: Bearer`.
 */
export const { GET, POST, DELETE } = mcpRoute({
  name: "okf-bundle-viewer",
  version: "0.1.0",
  // As on the pages: no finding names a path of the server.
  findingText: (text) => {
    try {
      return pathHider(readConfig())(text);
    } catch {
      return text;
    }
  },
  // Off without OKF_EMBEDDING_MODEL; then `search` is the full-text search alone.
  semantic: mcpSemantic,
  // The same pages as below the text of the reading page; none without the model,
  // and no such field while the admin has them switched off.
  related: async (page, view) =>
    featureActive("related") ? relatedRows({ page, view }) : null,
  // Beside okf-reading: the skills of the approved plugins.
  liveSkills: publishedSkills,
  pluginsUrl: publishedSkillsUrl,
  prepare: async () => {
    await ensureInstance();
    await currentLibrary();
  },
});
