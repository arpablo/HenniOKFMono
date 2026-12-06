import { agentOfToken } from "@okfmono/okf-accounts/tokens";
import { type OkfMcpHandler, createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import type { OkfMcpOptions } from "@okfmono/okf-mcp/server";

/**
 * The route of MCP for the App Router (`app/api/mcp/route.ts`): one handler
 * per process, which accepts the access tokens of agents. `prepare` runs
 * before each request, so that the application can make sure its index is
 * in place.
 */

export type McpRouteOptions = OkfMcpOptions & { prepare?: () => Promise<unknown> };

const KEY = Symbol.for("okfmono.next.mcp");
const slot = globalThis as unknown as Record<symbol, OkfMcpHandler | undefined>;

export function mcpRoute(options: McpRouteOptions) {
  const { prepare, ...server } = options;
  const handler = () =>
    (slot[KEY] ??= createOkfMcpHandler({
      ...server,
      verify: (token) => {
        const agent = agentOfToken(token);
        return agent ? { id: agent.account.id } : null;
      },
    }));
  const serve = async (request: Request) => {
    await prepare?.();
    return handler().fetch(request);
  };
  return { GET: serve, POST: serve, DELETE: serve };
}
