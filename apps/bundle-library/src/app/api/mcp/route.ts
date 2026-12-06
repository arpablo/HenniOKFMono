import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { currentLibrary } from "../../../lib/library";
import { ensureInstance } from "../../../lib/instance";

export const dynamic = "force-dynamic";

/**
 * The MCP endpoint for agents: the protocol 2026-07-28 with the skills, and
 * stateless Streamable HTTP of the 2025 era; an access token of an agent in
 * `Authorization: Bearer`.
 */
export const { GET, POST, DELETE } = mcpRoute({
  name: "okf-bundle-library",
  version: "0.1.0",
  prepare: async () => {
    await ensureInstance();
    await currentLibrary();
  },
});
