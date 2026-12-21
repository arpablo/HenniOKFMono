import { serveStdio } from "@modelcontextprotocol/server/stdio";
import type { Transport } from "@modelcontextprotocol/server";
import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import { type BundleScope, configureScope } from "@okfmono/okf-index/scope";
import type { McpCaller } from "@okfmono/okf-mcp/comments";
import { type OkfMcpOptions, createOkfMcpServer } from "@okfmono/okf-mcp/server";
import { scopeOf } from "./bundle-visibility";
import { mcpComments } from "./mcp-route";

/**
 * MCP over stdio, for one client: the process that an agent starts, as the
 * desktop application offers it. The process serves one account for its
 * whole life:
 *
 * - with the API key of an agent (`apiKey`), that agent: it reads what
 *   agents see and writes comments under its name;
 * - without a key, a guest: the reading tools only, and the bundles a guest
 *   sees.
 *
 * The application has configured the accounts, the comments, the visibility
 * and the index before (`configureInstance()`, `setUpUsers()`,
 * `configureIndex()`). The index is only read: `openIndex()` takes a new
 * index file as soon as the application has put it in place.
 */

export class StdioKeyRejected extends Error {}

export type McpStdioOptions = OkfMcpOptions & {
  /** The API key of an agent; null or empty serves a guest. */
  apiKey?: string | null;
  /** Another transport than the stdio of the process; for tests. */
  transport?: Transport;
};

/** The account of a key, or null without one; throws when the key is not an agent's. */
export async function stdioAccount(
  apiKey: string | null | undefined,
): Promise<SignedIn | null> {
  const key = apiKey?.trim();
  if (!key) return null;
  const who = await identify(new Headers({ authorization: `Bearer ${key}` }));
  if (!who || who.via !== "apiKey") throw new StdioKeyRejected("The API key is not valid.");
  if (!can(who.role, "mcp")) {
    throw new StdioKeyRejected(
      "The API key does not belong to an account with the role agent.",
    );
  }
  return who;
}

/** Serves MCP on stdio until the client closes it; resolves with the handle once it listens. */
export async function serveMcpOverStdio(options: McpStdioOptions) {
  const { apiKey, transport, ...server } = options;
  const account = await stdioAccount(apiKey);
  // Every read of the index sees what this account sees; worked out at most once a second.
  let kept: { at: number; scope: BundleScope | null } | null = null;
  configureScope(() => {
    const now = Date.now();
    if (!kept || now - kept.at > 1000)
      kept = { at: now, scope: scopeOf(account?.role ?? null) };
    return kept.scope;
  });
  const caller: McpCaller | null = account
    ? {
        id: account.id,
        username: account.username,
        via: account.via,
        mayUseMcp: true,
        account,
      }
    : null;
  return serveStdio(() => createOkfMcpServer({ comments: mcpComments, ...server }, caller), {
    transport,
    onerror: () => {
      // Without details: neither content nor requests stand in the log.
      console.error("mcp: message failed");
    },
  });
}
