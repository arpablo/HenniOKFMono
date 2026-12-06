import { OAuthError, createMcpHandler, requireBearerAuth } from "@modelcontextprotocol/server";
import { type OkfMcpOptions, createOkfMcpServer } from "./server";

/**
 * The HTTP face of the server: one endpoint for the current protocol
 * (2026-07-28) and, statelessly, for the 2025 one (2025-11-25 back to
 * 2024-11-05) over Streamable HTTP. Every request needs a bearer token,
 * which the application checks with `verify`; the handler answers 401 with
 * a `WWW-Authenticate` challenge otherwise.
 */

export type McpCaller = {
  /** Who the token belongs to, as the application names them. */
  id: string;
};

export type OkfMcpHandlerOptions = OkfMcpOptions & {
  /** The caller of a token, or null when the token is not accepted. */
  verify: (token: string) => McpCaller | null | Promise<McpCaller | null>;
};

/** How long a verified token counts for one request, in seconds; the check runs on every request. */
const VERIFIED_FOR = 300;

export type OkfMcpHandler = {
  fetch: (request: Request) => Promise<Response>;
  close: () => Promise<void>;
};

export function createOkfMcpHandler(options: OkfMcpHandlerOptions): OkfMcpHandler {
  const { verify, ...server } = options;
  const mcp = createMcpHandler(() => createOkfMcpServer(server), { legacy: "stateless" });
  const gate = requireBearerAuth({
    verifier: {
      async verifyAccessToken(token: string) {
        const caller = await verify(token);
        if (!caller) throw new OAuthError("invalid_token", "The access token is not valid.");
        return {
          token,
          clientId: caller.id,
          scopes: [],
          expiresAt: Math.floor(Date.now() / 1000) + VERIFIED_FOR,
        };
      },
    },
  });
  return {
    async fetch(request: Request) {
      const auth = await gate(request);
      if (auth instanceof Response) return auth;
      return mcp.fetch(request, { authInfo: auth });
    },
    close: () => mcp.close(),
  };
}
