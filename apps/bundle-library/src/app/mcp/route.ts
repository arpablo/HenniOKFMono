import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { currentLibrary } from "../../lib/library";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

/**
 * The MCP endpoint for agents: POST only, the protocol 2026-07-28 with the
 * skills and the revisions of 2025 without a session; the API key of an
 * account with the role agent in `Authorization: Bearer`.
 */
export const { GET, POST, DELETE } = mcpRoute({
  name: "okf-bundle-library",
  version: "0.1.0",
  prepare: async () => {
    await ensureInstance();
    await currentLibrary();
  },
});
