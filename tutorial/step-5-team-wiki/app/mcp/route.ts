import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { WIKI } from "../../src/agents.ts";
import { registerProposeTool } from "../../src/propose-tool.ts";
import { openAccounts } from "../accounts.ts";
import "../library.ts";

/** The wiki for agents over the network, each with the API key of its account. */
export const { GET, POST, DELETE } = mcpRoute({
  ...WIKI,
  prepare: openAccounts,
  tools: registerProposeTool,
});
