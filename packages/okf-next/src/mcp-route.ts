import { can } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import { type OkfMcpHandler, createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import type { OkfMcpOptions } from "@okfmono/okf-mcp/server";

/**
 * The route of MCP for the App Router (`app/mcp/route.ts`): one handler per
 * process, which accepts the API keys of accounts with the role agent.
 * `prepare` runs before each request, so that the application can make sure
 * its accounts and its index are in place.
 */

export type McpRouteOptions = OkfMcpOptions & { prepare?: () => Promise<unknown> };

const KEY = Symbol.for("okfmono.next.mcp");
const slot = globalThis as unknown as Record<symbol, OkfMcpHandler | undefined>;

export function mcpRoute(options: McpRouteOptions) {
  const { prepare, ...server } = options;
  const handler = () =>
    (slot[KEY] ??= createOkfMcpHandler({
      ...server,
      identify: async (request) => {
        const who = await identify(request);
        return who
          ? {
              id: who.id,
              username: who.username,
              via: who.via,
              mayUseMcp: can(who.role, "mcp"),
            }
          : null;
      },
    }));
  const serve = async (request: Request) => {
    await prepare?.();
    return handler().fetch(request);
  };
  return { GET: serve, POST: serve, DELETE: serve };
}
