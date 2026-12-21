/**
 * MCP without a key: with `OKF_MCP_PUBLIC=true` the route `/mcp` also serves
 * a request without an `Authorization` header. Such a request sees what a
 * guest sees and gets the reading tools only; it is limited per address
 * (`mcpGuest` of `@okfmono/okf-accounts/limits`). Without the setting every
 * request needs the API key of an agent, as before.
 */

/** The name of the setting that opens MCP for reading without a key. */
export const MCP_PUBLIC_ENV = "OKF_MCP_PUBLIC";

/** Whether a value of `OKF_MCP_PUBLIC` opens MCP: only `true`. */
export function isMcpPublic(value: string | undefined | null): boolean {
  return value?.trim().toLowerCase() === "true";
}

const KEY = Symbol.for("okfmono.next.mcp.public");
const slot = globalThis as unknown as Record<symbol, boolean | undefined>;

/** Opens or closes MCP for requests without a key. */
export function configureMcpPublic(open: boolean): void {
  slot[KEY] = open;
}

/** Whether MCP serves requests without a key. */
export function mcpPublic(): boolean {
  return slot[KEY] === true;
}

/**
 * The address a request without a key is counted under: the last entry of
 * `X-Forwarded-For`, which the proxy in front of the application adds, then
 * `X-Real-IP`; without either all such requests share one count.
 */
export function clientAddress(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const last = forwarded
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .pop();
  return last || request.headers.get("x-real-ip")?.trim() || "unknown";
}
