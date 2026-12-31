import { serveStdio } from "@modelcontextprotocol/server/stdio";
import type { Transport } from "@modelcontextprotocol/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { type BundleScope, configureScope } from "@okfmono/okf-index/scope";
import { type OkfMcpOptions, createOkfMcpServer } from "@okfmono/okf-mcp/server";
import { scopeOf } from "./bundle-visibility";

/**
 * MCP over stdio, for one client: the process that an agent starts, as the
 * desktop application offers it. The client reads as a guest, with the
 * reading tools only and the bundles a guest sees. There are no accounts to
 * sign in to and no comments to write.
 *
 * The application has configured the visibility and the index before
 * (`configureInstance()`, `configureIndex()`). The index is only read:
 * `openIndex()` takes a new index file as soon as the application has put it
 * in place.
 */

export type McpStdioOptions = OkfMcpOptions & {
  /** Another transport than the stdio of the process; for tests. */
  transport?: Transport;
};

/** Serves MCP on stdio until the client closes it; resolves with the handle once it listens. */
export async function serveMcpOverStdio(options: McpStdioOptions) {
  const { transport, ...server } = options;
  // Every read of the index sees what a guest sees; worked out at most once a second.
  let kept: { at: number; scope: BundleScope | null } | null = null;
  configureScope(() => {
    const now = Date.now();
    if (!kept || now - kept.at > 1000) kept = { at: now, scope: scopeOf(null) };
    return kept.scope;
  });
  const built: McpServer = await createOkfMcpServer(server, null);
  return serveStdio(() => built, {
    transport,
    onerror: () => {
      // Without details: neither content nor requests stand in the log.
      console.error("mcp: message failed");
    },
  });
}
