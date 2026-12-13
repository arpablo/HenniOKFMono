/**
 * Roles and permissions. Who may do what is decided only here. This file
 * also runs in the browser; signing in itself lives in `users.ts`.
 *
 * A visitor who is not signed in is a guest: `role` is then null. A new
 * permission gets its name and its roles here, plus a case in the test of
 * the package.
 */

/** The roles of signed-in accounts, in the order the UI lists them. */
export const ROLES = ["user", "admin", "agent"] as const;

export type Role = (typeof ROLES)[number];

/** The role a new account gets when nothing else is chosen. */
export const DEFAULT_ROLE: Role = "user";

export function isRole(value: unknown): value is Role {
  return ROLES.includes(value as Role);
}

export type Permission =
  /** Read what the application shows publicly. */
  | "read"
  /** See and manage the own account: password, passkeys, sign out. */
  | "account"
  /** Manage accounts and API keys. */
  | "users"
  /** Write comments on pages; see and answer the own ones. */
  | "comment"
  /** Rate pages with stars and see the own favorites. */
  | "rate"
  /** See and answer every comment, without archiving them. */
  | "review"
  /** Archive and reopen comments. */
  | "moderate"
  /** Use the MCP server, only with an API key. */
  | "mcp"
  /** Choose the style variant for everyone and keep custom variants. */
  | "styles"
  /** See the state of the instance and read the bundles again now. */
  | "status"
  /** Change the sources of a library. */
  | "sources"
  /** Keep the folders of a library. */
  | "folders"
  /** Switch the extensions of the application on and off. */
  | "extensions";

/** What a guest may do, without signing in. */
const GUEST: readonly Permission[] = ["read"];

const PERMISSIONS: Record<Role, readonly Permission[]> = {
  user: [...GUEST, "account", "comment", "rate"],
  admin: [
    ...GUEST,
    "account",
    "comment",
    "rate",
    "review",
    "moderate",
    "users",
    "styles",
    "status",
    "sources",
    "folders",
    "extensions",
  ],
  /** The agent reads over MCP, and comments and answers comments there. */
  agent: [...GUEST, "account", "comment", "review", "mcp"],
};

/** Whether a role has a permission. `null` is a guest. */
export function can(role: Role | null | undefined, permission: Permission): boolean {
  return (role ? PERMISSIONS[role] : GUEST).includes(permission);
}

/** Who is signed in, in the shape pages and routes need. */
export type SignedIn = {
  id: string;
  name: string;
  username: string;
  role: Role;
  /** Whether through a browser session or an API key. */
  via: "session" | "apiKey";
};

/** The start of every API key; by it the application recognizes one. */
export const API_KEY_PREFIX = "okfa_";

/** Only accounts with this role get API keys. */
export const API_KEY_ROLE: Role = "agent";

/** The e-mail address Better Auth keeps for an account; it is never shown. */
export const emailFor = (username: string) => `${username}@okf-accounts.invalid`;

/**
 * Username: 3 to 30 characters of lowercase letters, digits, dot and
 * underscore, beginning with a letter or a digit. The plugin `username` of
 * Better Auth takes no hyphens.
 */
export const USERNAME = /^[a-z0-9][a-z0-9._]{2,29}$/;

export const LIMITS = { password: 10, name: 80, email: 254 } as const;

/** Whether an e-mail address is the placeholder of `emailFor`: nobody can receive it. */
export const isPlaceholderEmail = (email: string | null | undefined) =>
  !email || email.toLowerCase().endsWith("@okf-accounts.invalid");

/**
 * Who may create an account. `off`: only the admin. `approval`: anyone, with
 * a confirmed e-mail address, and the account waits until an admin approves
 * it. `open`: anyone, with a confirmed e-mail address.
 */
export const SIGN_UP_MODES = ["off", "approval", "open"] as const;

export type SignUpMode = (typeof SIGN_UP_MODES)[number];

export function isSignUpMode(value: unknown): value is SignUpMode {
  return SIGN_UP_MODES.includes(value as SignUpMode);
}

/**
 * The ban reason of an account that registered itself and waits for an
 * admin. Such an account cannot sign in; approving it lifts the ban.
 */
export const PENDING_REASON = "okf:awaiting-approval";

/** The message of the library when an account that waits for approval signs in. */
export const PENDING_MESSAGE = "This account is waiting for approval.";

/** The captcha services whose widget the sign-up form shows. */
export const CAPTCHA_PROVIDERS = ["turnstile", "hcaptcha"] as const;

export type CaptchaProvider = (typeof CAPTCHA_PROVIDERS)[number];

/** A captcha as the browser needs it: the service and its public site key. */
export type CaptchaWidget = { provider: CaptchaProvider; siteKey: string };

/** The header in which the browser sends the answer of the captcha. */
export const CAPTCHA_HEADER = "x-captcha-response";

/** The plain form of an e-mail address the forms accept. */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
