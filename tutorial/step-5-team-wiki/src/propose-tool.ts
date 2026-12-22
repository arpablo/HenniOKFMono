import type { McpCaller } from "@okfmono/okf-mcp/comments";
import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { OWN_BUNDLE, propose } from "./proposals.ts";

/** Lets an agent with an account propose a new text for a page. It never writes the page. */
export function registerProposeTool(server: McpServer, caller: McpCaller | null): void {
  if (!caller) return;
  server.registerTool(
    "propose_page",
    {
      title: "Propose a new text for a page",
      description: `Proposes a new text for a page of the bundle "${OWN_BUNDLE}". An admin sees the difference and accepts or rejects it. Read the page first and change only what is needed.`,
      inputSchema: z.object({
        route: z.string().describe("The route of the page, as read_page takes it."),
        text: z
          .string()
          .min(1)
          .max(100_000)
          .describe("The whole new text, without front matter."),
        reason: z.string().min(1).max(500).describe("What changes and why, in one sentence."),
        comment: z
          .number()
          .int()
          .optional()
          .describe("The id of the comment that asked for it."),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async ({ comment = null, ...rest }) => {
      try {
        const { title } = propose({ ...rest, comment, agent: caller.username });
        const text = `The new text for "${title}" waits for an admin.`;
        return { content: [{ type: "text", text }] };
      } catch (error) {
        return { content: [{ type: "text", text: (error as Error).message }], isError: true };
      }
    },
  );
}
