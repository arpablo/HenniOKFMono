/**
 * The addresses of the pages of accounts that every application has, and the
 * check of an address to return to. Pure: no import.
 */
export const ACCOUNT_PATHS = {
  signIn: "/sign-in",
  account: "/account",
  manage: "/admin/accounts",
  mcp: "/api/mcp",
} as const;

/** The page of the tokens of an agent. */
export function tokensPath(id: string): string {
  return `${ACCOUNT_PATHS.manage}/${encodeURIComponent(id)}`;
}

/** The page to sign in, with where to return after. */
export function signInPath(next?: string | null): string {
  const safe = safeReturn(next);
  return safe && safe !== "/"
    ? `${ACCOUNT_PATHS.signIn}?next=${encodeURIComponent(safe)}`
    : ACCOUNT_PATHS.signIn;
}

/**
 * An address of this application to return to, or null: only a path that
 * starts with one `/`, no scheme, no host, no backslash, no control character.
 */
export function safeReturn(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 2000) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (/\p{Cc}/u.test(value)) return null;
  return value;
}

/** An address with a notice code in its query, before an anchor; replaces an older notice. */
export function withNotice(
  address: string,
  key: string,
  code: string | null,
  anchor = "",
): string {
  const url = new URL(address, "http://local");
  url.searchParams.delete("notice");
  url.searchParams.delete("comment");
  if (code) url.searchParams.set(key, code);
  const query = url.searchParams.toString();
  return `${url.pathname}${query ? `?${query}` : ""}${anchor}`;
}
