import {
  type AuthInfo,
  PROTOCOL_VERSION_META_KEY,
  WebStandardStreamableHTTPServerTransport,
  createMcpHandler,
} from "@modelcontextprotocol/server";
import { openIndex } from "@okfmono/okf-index/read";
import type { McpCaller } from "./comments.ts";
import { NO_INDEX, type OkfMcpOptions, createOkfMcpServer } from "./server.ts";

/**
 * The HTTP face of the server, free of any framework: `fetch` takes a
 * `Request` and answers a `Response`. It serves the current protocol
 * (2026-07-28) and, without a session, the revisions of 2025 over
 * Streamable HTTP. Only POST; GET and DELETE answer 405.
 *
 * Every request must come from an account that the application recognizes
 * by an API key (`identify`, `via: "apiKey"`); a session cookie is not
 * accepted. Without one 401, with an account that may not use MCP 403,
 * both before the server sees the request; without an index 503; with a
 * body over 16 MB 413.
 *
 * With `public` a request without an `Authorization` header is served as
 * well, without a caller: the server then offers the reading tools only.
 * A header with a key that is not recognized still answers 401, so that a
 * wrong key never falls back to the guest silently.
 */

export type { McpCaller };

export type OkfMcpHandlerOptions = OkfMcpOptions & {
  /** Who sends the request, or null. */
  identify: (request: Request) => Promise<McpCaller | null>;
  /** Whether a request without a key is served, without a caller; read per request. */
  public?: () => boolean;
  /**
   * The address of the application as the sender of a request reaches it,
   * without a slash at the end: the pages of the answers carry their
   * address below it as `url`. Null, or absent, where there is none.
   */
  base?: (request: Request) => string | null;
};

export type OkfMcpHandler = {
  fetch: (request: Request) => Promise<Response>;
  close: () => Promise<void>;
};

/** The largest request body the handler takes. */
export const MCP_MAX_BYTES = 16 * 1024 * 1024;

const rpcError = (status: number, message: string) =>
  Response.json({ jsonrpc: "2.0", error: { code: -32000, message }, id: null }, { status });

/**
 * Whether a request comes from a revision of 2025: in the revision
 * 2026-07-28 every request carries its protocol version in `_meta`. The SDK
 * offers `isLegacyRequest` for this, but with a limit above 4 MiB it
 * classifies every request as new (SDK 2.4.0).
 */
async function fromLegacyRevision(request: Request): Promise<boolean> {
  let message: unknown;
  try {
    message = await request.clone().json();
  } catch {
    return false;
  }
  if (Array.isArray(message)) return true;
  const meta = (message as { params?: { _meta?: Record<string, unknown> } } | null)?.params
    ?._meta;
  return typeof meta?.[PROTOCOL_VERSION_META_KEY] !== "string";
}

function notAllowed(): Response {
  return Response.json(
    { error: "The MCP server takes only POST; it keeps no session." },
    { status: 405, headers: { allow: "POST" } },
  );
}

export function createOkfMcpHandler(options: OkfMcpHandlerOptions): OkfMcpHandler {
  const { identify, public: open, base: baseOf, ...server } = options;

  /**
   * The revision 2026-07-28: a server of its own for every request. The
   * handler arises at the first request, not when the module loads: with
   * `responseMode: "json"` the SDK writes a warning when it is created (no
   * tool here sends notifications that it could drop).
   */
  let modern: ReturnType<typeof createMcpHandler> | null = null;
  const modernHandler = () =>
    (modern ??= createMcpHandler(
      (ctx) =>
        createOkfMcpServer(
          server,
          (ctx.authInfo?.extra?.caller as McpCaller) ?? null,
          (ctx.authInfo?.extra?.base as string) ?? null,
        ),
      {
        legacy: "reject",
        responseMode: "json",
        maxRequestBodySize: MCP_MAX_BYTES,
        onerror: () => {
          // Without details: neither content nor requests stand in the log.
          console.error("mcp: request failed");
        },
      },
    ));

  /** A client of a revision of 2025: per request a server and a transport without a session. */
  async function legacyRevision(
    request: Request,
    caller: McpCaller | null,
    base: string | null,
  ): Promise<Response> {
    const mcp = await createOkfMcpServer(server, caller, base);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    try {
      await mcp.connect(transport);
      return await transport.handleRequest(request);
    } finally {
      await transport.close().catch(() => {});
      await mcp.close().catch(() => {});
    }
  }

  return {
    async fetch(request: Request) {
      if (request.method !== "POST") return notAllowed();
      const anonymous = !request.headers.has("authorization") && open?.() === true;
      const found = anonymous ? null : await identify(request);
      const caller = found && found.via === "apiKey" ? found : null;
      if (!anonymous && !caller) {
        return Response.json(
          {
            error:
              "The MCP server requires an API key as bearer token (Authorization: Bearer okfa_…); a session is not accepted.",
          },
          { status: 401 },
        );
      }
      if (caller && !caller.mayUseMcp) {
        return Response.json(
          { error: "The MCP server requires the API key of an account with the role agent." },
          { status: 403 },
        );
      }
      if (!openIndex()) return rpcError(503, NO_INDEX);
      const length = Number(request.headers.get("content-length") ?? "0");
      if (length > MCP_MAX_BYTES)
        return rpcError(413, "The message is too large; at most 16 MB.");
      const base = baseOf?.(request) ?? null;
      const authInfo: AuthInfo = {
        token: "",
        clientId: caller?.username ?? "guest",
        scopes: [],
        extra: { caller, base },
      };
      try {
        if (await fromLegacyRevision(request))
          return await legacyRevision(request, caller, base);
        return await modernHandler().fetch(request, { authInfo });
      } catch {
        console.error("mcp: request failed");
        return rpcError(500, "The MCP request failed.");
      }
    },
    close: async () => {
      await modern?.close();
      modern = null;
    },
  };
}
