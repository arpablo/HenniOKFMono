import { createOkfMcpServer } from "@okfmono/okf-mcp/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { openLibrary, syncLibrary } from "./library.ts";

/** The address of the website; with it every page an agent names carries its link. */
const WEBSITE = process.env.WIKI_URL ?? null;

/** What the wiki tells an agent about itself, here and at `/mcp` of the website. */
export const WIKI = {
  name: "team-wiki",
  version: "0.1.0",
  instructions:
    "This is the wiki of our team. Look here first when a question is about how we work, and name the page you took the answer from.",
};

async function createServer() {
  const server = await createOkfMcpServer(WIKI, null, WEBSITE);
  server.registerTool(
    "sync_wiki",
    {
      title: "Sync the wiki",
      description: "Reads the sources of the wiki again. Call it after a page has changed.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    },
    async () => ({ content: [{ type: "text", text: await syncLibrary() }] }),
  );
  return server;
}

/** Serves an agent over stdin and stdout until it closes the connection. */
export function serveAgents(): void {
  openLibrary();
  serveStdio(createServer);
}
