import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { apiKey } from "@better-auth/api-key";
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { getMigrations } from "better-auth/db/migration";
import { admin, username } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements, userAc } from "better-auth/plugins/admin/access";
import Database from "better-sqlite3";
import { bearerToken } from "./http";
import { hit } from "./limits";
import {
  API_KEY_PREFIX,
  API_KEY_ROLE,
  DEFAULT_ROLE,
  LIMITS,
  type Role,
  type SignedIn,
  USERNAME,
  emailFor,
  isRole,
} from "./roles";

/**
 * The accounts. Sign-in, sessions, passwords, passkeys and API keys are
 * handled by Better Auth; here is only the setup of the library, the first
 * admin, the rule for the last admin and the answer to who sends a request.
 *
 * The application configures the accounts once with `configureAccounts()`:
 * the directory of the database `users.sqlite` (it is not derived and
 * belongs in the backup), the main address, further trusted origins, the
 * secret and the limit of sign-ins. The configuration and the open database live on `globalThis`,
 * so that every bundle of a framework such as Next.js sees the same.
 */

/** The shortest session secret. */
export const SECRET_MIN_LENGTH = 32;

/** Sign-in attempts per minute and address when the application sets none. */
export const SIGN_IN_LIMIT_DEFAULT = 30;

/** The file holding the generated secret when the application gives none. */
export const SECRET_FILE = "secret";

/** The database of the accounts in their directory. */
export const USERS_FILE = "users.sqlite";

export type AccountsConfig = {
  /** The directory of `users.sqlite` and of a generated secret; created when missing. */
  directory: () => string;
  /** The main address of the instance; passkeys are bound to its host. */
  url: () => URL;
  /**
   * Further origins from which a browser may sign in and send requests with
   * the cookie, such as `http://192.168.1.20:3382`; the main origin is always
   * trusted. Without them only the main origin is.
   */
  trustedOrigins?: () => readonly string[];
  /** The session secret, at least 32 characters; null to generate one in the directory. */
  secret?: () => string | null;
  /** Sign-in attempts per minute and address. */
  signInLimit?: () => number;
  /** The name of the application; it names the passkeys. */
  appName: string;
};

/** The accounts are not configured: nobody is signed in. */
export class AccountsNotConfigured extends Error {
  constructor() {
    super("The accounts are not configured: call configureAccounts() first.");
    this.name = "AccountsNotConfigured";
  }
}

type Slot = { config?: AccountsConfig; open?: Instance | null };
const KEY = Symbol.for("okfmono.accounts");
const slot = ((globalThis as unknown as Record<symbol, Slot>)[KEY] ??= {});

/** Sets the configuration; a later call replaces it and closes an open database. */
export function configureAccounts(config: AccountsConfig): void {
  closeUsers();
  slot.config = config;
}

/** Forgets the configuration; for tests. */
export function clearAccountsConfig(): void {
  closeUsers();
  slot.config = undefined;
}

function config(): AccountsConfig {
  if (!slot.config) throw new AccountsNotConfigured();
  return slot.config;
}

/** The host names of the own computer. */
const LOOPBACK = ["localhost", "127.0.0.1", "[::1]"];

/** Whether an address names the own computer. */
function isLoopback(url: URL): boolean {
  return LOOPBACK.includes(url.hostname);
}

/**
 * The origins from which a browser may send requests with the cookie: the
 * main origin and those the application names. The headers of a request
 * (`Host`, `X-Forwarded-Host`) never add one, so that the protection does
 * not depend on how a proxy treats them.
 *
 * While the main address names the own computer (a clone tried out
 * locally), every port of `localhost`, `127.0.0.1` and `[::1]` with its
 * protocol is trusted too, as patterns of Better Auth (`http://localhost:*`).
 * Such an origin cannot be served from another computer.
 */
export function trustedOrigins(): string[] {
  const c = config();
  const main = c.url();
  const origins = [main.origin];
  if (isLoopback(main)) {
    for (const host of LOOPBACK) {
      for (const o of [`${main.protocol}//${host}`, `${main.protocol}//${host}:*`]) {
        if (!origins.includes(o)) origins.push(o);
      }
    }
  }
  for (const raw of c.trustedOrigins?.() ?? []) {
    try {
      const u = new URL(raw);
      if ((u.protocol === "http:" || u.protocol === "https:") && !origins.includes(u.origin)) {
        origins.push(u.origin);
      }
    } catch {
      // An invalid address is left out.
    }
  }
  return origins;
}

/** Whether a browser may send requests with the cookie from this origin (`trustedOrigins()`). */
export function isTrustedOrigin(origin: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.origin !== origin) return false;
  const main = config().url();
  if (isLoopback(main) && isLoopback(url) && url.protocol === main.protocol) return true;
  return trustedOrigins().includes(origin);
}

/** The path of Better Auth for signing in with user name and password. */
const SIGN_IN_USERNAME = "/sign-in/username";

/** The hostname passkeys are bound to. */
export function passkeyHost(): string {
  return config().url().hostname;
}

/**
 * The main origin of the instance. If it is https, the library sets the
 * session cookie for encrypted connections only: signing in then works at
 * https addresses and at localhost, not over an http address in the network.
 */
export function mainOrigin(): { origin: string; secure: boolean } {
  const u = config().url();
  return { origin: u.origin, secure: u.protocol === "https:" };
}

/**
 * The session secret: from the application, otherwise from the file
 * `secret`. Without either, the file is created with a fresh value, readable
 * only by the application.
 */
function secret(dir: string): string {
  const given = config().secret?.();
  if (given && given.length >= SECRET_MIN_LENGTH) return given;
  const file = path.join(dir, SECRET_FILE);
  try {
    const read = fs.readFileSync(file, "utf8").trim();
    if (read.length >= SECRET_MIN_LENGTH) return read;
  } catch {
    // There is none yet.
  }
  const fresh = crypto.randomBytes(48).toString("base64url");
  fs.writeFileSync(file, `${fresh}\n`, { mode: 0o600 });
  return fresh;
}

const access = createAccessControl(defaultStatements);

/**
 * Better Auth for one database. The options are written literally in the
 * call, so that the types of the plugins (API keys, admin) reach `auth.api`.
 */
function create(db: Database.Database, dir: string) {
  const c = config();
  const url = c.url();
  return betterAuth({
    appName: c.appName,
    database: db,
    secret: secret(dir),
    // The main origin. A wildcard for "any address" (`allowedHosts: ["*"]`)
    // would be convenient, but makes every origin trusted in the library.
    baseURL: url.origin,
    // A request with a cookie must come from the main origin or from one the
    // application names; never from an origin taken from the headers.
    trustedOrigins: trustedOrigins(),
    // Only the admin creates accounts; there is no e-mail delivery.
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: LIMITS.password,
    },
    // In production the library limits requests per address. Signing in has
    // its own, configurable limit: behind a proxy all readers share one
    // address, and the default (3 in 10 seconds) would break parallel browser
    // tests.
    rateLimit: {
      customRules: {
        "/sign-in/*": { window: 60, max: c.signInLimit?.() ?? SIGN_IN_LIMIT_DEFAULT },
        // Every page asks for the session; that only reads and is not counted.
        "/get-session": false,
      },
    },
    // Besides the limit per address: attempts per user name, so that many
    // addresses together cannot try many passwords for one account.
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== SIGN_IN_USERNAME) return;
        const name = (ctx.body as { username?: unknown } | undefined)?.username;
        if (typeof name !== "string" || !name) return;
        const result = hit("accountSignIn", name.trim().toLowerCase());
        if (!result.ok) {
          throw new APIError(
            "TOO_MANY_REQUESTS",
            { message: "Too many sign-in attempts for this account." },
            { "retry-after": String(result.retryAfter) },
          );
        }
      }),
    },
    logger: { level: "error" },
    plugins: [
      username(),
      admin({
        ac: access,
        roles: {
          admin: access.newRole(adminAc.statements),
          user: access.newRole(userAc.statements),
          agent: access.newRole(userAc.statements),
        },
        defaultRole: DEFAULT_ROLE,
        adminRoles: ["admin"],
      }),
      passkey({ rpName: c.appName, rpID: url.hostname, origin: url.origin }),
      // Without rate limit: the library's default is ten requests a day.
      apiKey({ defaultPrefix: API_KEY_PREFIX, rateLimit: { enabled: false } }),
    ],
  });
}

type Auth = ReturnType<typeof create>;

type Instance = {
  file: string;
  db: Database.Database;
  auth: Auth;
  ready: Promise<void>;
};

/** The Better Auth setup for the configured directory. */
function instance(): Instance {
  const dir = config().directory();
  const file = path.join(dir, USERS_FILE);
  if (slot.open?.file === file && fs.existsSync(file)) return slot.open;
  slot.open?.db.close();
  fs.mkdirSync(dir, { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  const auth = create(db, dir);
  // Create the tables, and catch up after a new version of the library.
  const ready = getMigrations(auth.options).then((m) => m.runMigrations());
  slot.open = { file, db, auth, ready };
  return slot.open;
}

/** Better Auth, with its tables created. */
export async function auth(): Promise<Auth> {
  const i = instance();
  await i.ready;
  return i.auth;
}

/**
 * The open database of the accounts, with the tables of Better Auth. Other
 * packages keep records of an account in it, such as comments.
 */
export async function accountsDb(): Promise<Database.Database> {
  await auth();
  return instance().db;
}

/** Creates directory, database and tables; called at startup. */
export async function setUpUsers(): Promise<void> {
  await auth();
}

/** Closes the database; for tests that clean up their directory. */
export function closeUsers(): void {
  slot.open?.db.close();
  slot.open = null;
}

type Row = {
  id: string;
  name: string;
  username: string | null;
  role: string | null;
  banned: number | boolean | null;
};

function asSignedIn(row: Row, via: SignedIn["via"]): SignedIn | null {
  if (row.banned || !isRole(row.role)) return null;
  return { id: row.id, name: row.name, username: row.username ?? "", role: row.role, via };
}

/**
 * Who sends a request, or null for a guest. An API key in the header
 * `Authorization` comes first; otherwise the session cookie applies. Without
 * configured accounts nobody is signed in.
 */
export async function identify(source: Request | Headers): Promise<SignedIn | null> {
  const headers = source instanceof Headers ? source : source.headers;
  let a: Auth;
  try {
    a = await auth();
  } catch (error) {
    if (error instanceof AccountsNotConfigured) return null;
    throw error;
  }
  const bearer = bearerToken(headers);
  if (bearer?.startsWith(API_KEY_PREFIX)) {
    const result = await a.api.verifyApiKey({ body: { key: bearer } }).catch(() => null);
    const owner = result?.valid ? result.key?.referenceId : null;
    if (!owner) return null;
    const row = instance()
      .db.prepare("SELECT id, name, username, role, banned FROM user WHERE id = ?")
      .get(owner) as Row | undefined;
    return row ? asSignedIn(row, "apiKey") : null;
  }
  const session = await a.api.getSession({ headers }).catch(() => null);
  if (!session) return null;
  return asSignedIn(session.user as unknown as Row, "session");
}

/** How many accounts there are. Zero means: the first admin is still missing. */
export async function countAccounts(): Promise<number> {
  await auth();
  const row = instance().db.prepare("SELECT COUNT(*) AS n FROM user").get() as { n: number };
  return row.n;
}

/** The reasons an account input or action is rejected; each is a key in the labels. */
export const REJECTION_CODES = [
  "nameMissing",
  "usernameInvalid",
  "passwordTooShort",
  "passwordMismatch",
  "usernameTaken",
  "alreadyAccount",
  "lastAdmin",
  "apiKeyOnlyAgent",
  "unknownRole",
] as const;

export type RejectionCode = (typeof REJECTION_CODES)[number];

/**
 * An input or action that breaks the rules for accounts. `code` names the
 * text in the labels; the message itself is English, for logs.
 */
export class AccountRejected extends Error {
  constructor(
    readonly code: RejectionCode,
    readonly values: Record<string, string | number> = {},
  ) {
    super(`Account rejected: ${code}`);
    this.name = "AccountRejected";
  }
}

/**
 * Creates an account without anyone being signed in: for the first admin, the
 * user management and tests.
 */
export async function createAccount(input: {
  name: string;
  username: string;
  password: string;
  role: Role;
}): Promise<{ id: string }> {
  const a = await auth();
  const name = input.name.trim().slice(0, LIMITS.name);
  const login = input.username.trim().toLowerCase();
  if (!name) throw new AccountRejected("nameMissing");
  if (!USERNAME.test(login)) throw new AccountRejected("usernameInvalid");
  if (input.password.length < LIMITS.password) {
    throw new AccountRejected("passwordTooShort", { n: LIMITS.password });
  }
  const exists = instance().db.prepare("SELECT 1 FROM user WHERE username = ?").get(login);
  if (exists) throw new AccountRejected("usernameTaken");
  const ctx = await a.$context;
  const user = await ctx.internalAdapter.createUser(
    {
      email: emailFor(login),
      name,
      emailVerified: true,
      role: input.role,
      username: login,
      displayUsername: login,
    },
    // Where the account comes from; the library keeps it for its checks.
    { method: "admin" },
  );
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(input.password),
  });
  return { id: user.id };
}

/** Creates the first admin. Works only as long as there is no account. */
export async function createFirstAdmin(input: {
  name: string;
  username: string;
  password: string;
}): Promise<void> {
  if ((await countAccounts()) > 0) throw new AccountRejected("alreadyAccount");
  await createAccount({ ...input, role: "admin" });
}

export type Account = {
  id: string;
  name: string;
  username: string;
  role: Role | null;
  banned: boolean;
  createdAt: string;
  apiKeys: { id: string; name: string; start: string; createdAt: string }[];
};

/** All accounts with their API keys, ordered by name. Only for the user management. */
export async function listAccounts(): Promise<Account[]> {
  await auth();
  const db = instance().db;
  const users = db
    .prepare("SELECT id, name, username, role, banned, createdAt FROM user")
    .all() as (Row & { createdAt: string })[];
  const keys = db
    .prepare("SELECT id, name, start, referenceId, createdAt FROM apikey ORDER BY createdAt")
    .all() as {
    id: string;
    name: string | null;
    start: string | null;
    referenceId: string;
    createdAt: string;
  }[];
  return users
    .map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username ?? "",
      role: isRole(u.role) ? u.role : null,
      banned: Boolean(u.banned),
      createdAt: String(u.createdAt),
      apiKeys: keys
        .filter((k) => k.referenceId === u.id)
        .map((k) => ({
          id: k.id,
          name: k.name ?? "",
          start: k.start ?? "",
          createdAt: String(k.createdAt),
        })),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/** How many admins are not banned; the last one stays. */
export async function countAdmins(): Promise<number> {
  return (await listAccounts()).filter((k) => k.role === "admin" && !k.banned).length;
}

/** What is to happen to an account; the rule for the last admin checks it. */
export type AccountChange = { kind: "delete" } | { kind: "ban" } | { kind: "role"; role: Role };

/**
 * The last admin who is not banned can be neither deleted nor banned nor
 * demoted. That way nobody locks themselves out. Throws `AccountRejected` if
 * the change would hit the last admin account.
 */
export async function protectLastAdmin(id: string, change: AccountChange): Promise<void> {
  if (change.kind === "role" && change.role === "admin") return;
  const account = (await listAccounts()).find((k) => k.id === id);
  if (account?.role !== "admin" || account.banned) return;
  if ((await countAdmins()) <= 1) throw new AccountRejected("lastAdmin");
}

/**
 * Creates an API key for an account and returns it. Only an account with the
 * role agent gets one. The key appears only in this answer; its hash is
 * stored. The caller has checked the permission.
 */
export async function createApiKey(
  id: string,
  name: string,
  fallbackName: string,
): Promise<string> {
  const account = (await listAccounts()).find((k) => k.id === id);
  if (account?.role !== API_KEY_ROLE) throw new AccountRejected("apiKeyOnlyAgent");
  const a = await auth();
  const key = await a.api.createApiKey({
    body: { name: name.trim().slice(0, 60) || fallbackName, userId: id },
  });
  return key.key;
}

/** Revokes an API key. The caller has checked the permission. */
export async function deleteApiKey(id: string): Promise<void> {
  await auth();
  instance().db.prepare("DELETE FROM apikey WHERE id = ?").run(id);
}
