/**
 * The addresses of the pages of accounts that every application has, and the
 * check of an address to return to. Pure: no import.
 */
export const ACCOUNT_PATHS = {
  signIn: "/sign-in",
  /** Signing up, while the instance allows it. */
  signUp: "/sign-up",
  /** Asking for a link to a new password. */
  forgotPassword: "/forgot-password",
  /** Setting the new password from that link. */
  resetPassword: "/reset-password",
  account: "/account",
  users: "/users",
  /** The routes of the library of the accounts, `app/api/auth/[...all]/route.ts`. */
  auth: "/api/auth",
  mcp: "/mcp",
} as const;

/** The status page of the instance, for the admin. */
export const STATUS_PATH = "/status";

/** The own favorites: the pages an account rated, from four stars on. */
export const FAVORITES_PATH = "/favorites";

/** Every comment an account may see: its own, or every one for the admin. */
export const COMMENTS_PATH = "/comments";

/** The page of the plugins made from the skills of the bundles, and the route of their files below it. */
export const PLUGINS_PATH = "/plugins";

/** The files of the route `app/plugins/[file]/route.ts` with a fixed name. */
export const PLUGIN_FILES = {
  /** The marketplace of Claude Code, added by its address. */
  marketplace: "marketplace.json",
  /** The marketplace as a directory in a zip file, for Codex. */
  archive: "marketplace.zip",
  /** How an agent loads a plugin, as Markdown. */
  install: "install.md",
} as const;

/** The archive of one plugin. */
export function pluginArchivePath(name: string): string {
  return `${PLUGINS_PATH}/${encodeURIComponent(name)}.zip`;
}

/** The addresses of the style variants: the choice, the editor, the routes. */
export const STYLE_PATHS = {
  choice: "/settings/styles",
  customize: "/settings/styles/customize",
  /** The choice of a variant for oneself. */
  personal: "/layout",
  /** `app/style.js/route.ts`, the script in the head of every page. */
  script: "/style.js",
} as const;

/** The script in the head, for a place with a variant of its own with its identifier. */
export function styleScriptAddress(place: string | null): string {
  return place
    ? `${STYLE_PATHS.script}?style=${encodeURIComponent(place)}`
    : STYLE_PATHS.script;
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
 * starts with one `/`, no scheme, no host, no backslash, no white space or
 * control character.
 */
export function safeReturn(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 2000) return null;
  return /^\/(?!\/)[^\\\s\p{Cc}]*$/u.test(value) ? value : null;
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
