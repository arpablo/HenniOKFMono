import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { enterMcp, hit, tooManyRequests } from "@okfmono/okf-accounts/limits";
import { identify } from "@okfmono/okf-accounts/users";
import { asVisitor } from "./bundle-visibility";
import {
  changeComment,
  createComment,
  getComment,
  pageOfComments,
  mayComment,
  mayRead,
} from "@okfmono/okf-comments/comments";
import { type Comment, CommentRejected } from "@okfmono/okf-comments/model";
import type { McpComments, McpCommentResult } from "@okfmono/okf-mcp/comments";
import { type OkfMcpHandler, createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import type { OkfMcpOptions } from "@okfmono/okf-mcp/server";

/**
 * The route of MCP for the App Router (`app/mcp/route.ts`): one handler per
 * process, which accepts the API keys of accounts with the role agent.
 * `prepare` runs before each request, so that the application can make sure
 * its accounts and its index are in place. The comment tools act as the
 * account of the key, with the rights of its role (`mcpComments`).
 *
 * Requests are limited per account of a key (`mcp` of
 * `@okfmono/okf-accounts/limits`), and an account runs only so many at the
 * same time; one more is refused with 429 before the server sees it.
 */

export type McpRouteOptions = OkfMcpOptions & { prepare?: () => Promise<unknown> };

/** The comments of `@okfmono/okf-comments` for the account of a request. */
export const mcpComments: McpComments = (caller) => {
  const actor = (caller.account as SignedIn | undefined) ?? null;
  if (!actor || !mayComment(actor)) return null;
  const write = async (work: () => Promise<Comment>): Promise<McpCommentResult> => {
    try {
      return { comment: await work() };
    } catch (error) {
      if (error instanceof CommentRejected) return { error: error.message };
      throw error;
    }
  };
  return {
    list: ({ page, state, bundles, limit, offset }) =>
      pageOfComments(
        actor,
        { page, states: state === "all" ? null : [state], bundles },
        { limit, offset },
      ),
    get: async (id) => {
      const c = await getComment(id);
      return c && mayRead(actor) ? c : null;
    },
    create: ({ bundle, route, pageTitle, text }) =>
      write(() =>
        createComment(
          actor,
          { bundle, route, element: "", kind: "page", excerpt: "", text },
          () => pageTitle,
        ),
      ),
    reply: (id, text) => write(() => changeComment(actor, id, { text })),
  };
};

const KEY = Symbol.for("okfmono.next.mcp");
const slot = globalThis as unknown as Record<symbol, OkfMcpHandler | undefined>;

export function mcpRoute(options: McpRouteOptions) {
  const { prepare, ...server } = options;
  // The account is identified once per request: for the limit, then for the server.
  const identified = new WeakMap<Request, Promise<SignedIn | null>>();
  const identifyOnce = (request: Request) => {
    let found = identified.get(request);
    if (!found) {
      found = identify(request);
      identified.set(request, found);
    }
    return found;
  };
  const handler = () =>
    (slot[KEY] ??= createOkfMcpHandler({
      comments: mcpComments,
      ...server,
      identify: async (request) => {
        const who = await identifyOnce(request);
        return who
          ? {
              id: who.id,
              username: who.username,
              via: who.via,
              mayUseMcp: can(who.role, "mcp"),
              account: who,
            }
          : null;
      },
    }));
  const serve = async (request: Request) => {
    await prepare?.();
    const account = await identifyOnce(request);
    // The tools see the bundles the account may see, as the pages do.
    const fetch = () => asVisitor(account, () => handler().fetch(request));
    if (!account || account.via !== "apiKey") return fetch();
    const limited = hit("mcp", account.id);
    if (!limited.ok) return tooManyRequests(limited.retryAfter);
    const leave = enterMcp(account.id);
    if (!leave) return tooManyRequests(1, { error: "Too many requests at the same time." });
    try {
      return await fetch();
    } finally {
      leave();
    }
  };
  return { GET: serve, POST: serve, DELETE: serve };
}
