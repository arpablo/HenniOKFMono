import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { apiKey } from "@better-auth/api-key";
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { getMigrations } from "better-auth/db/migration";
import { admin, captcha, username } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements, userAc } from "better-auth/plugins/admin/access";
import Database from "better-sqlite3";
import { bearerToken } from "./http";
import { hit } from "./limits";
import {
  API_KEY_PREFIX,
  API_KEY_ROLE,
  type CaptchaWidget,
  DEFAULT_ROLE,
  EMAIL,
  LIMITS,
  PENDING_MESSAGE,
  PENDING_REASON,
  type Role,
  type SignUpMode,
  type SignedIn,
  USERNAME,
  emailFor,
  isPlaceholderEmail,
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
 * secret, the limit of sign-ins and, for signing up and for a forgotten
 * password, the delivery of e-mail, the mode of signing up and a captcha. The configuration and the open database live on `globalThis`,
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
  /**
   * Who may create an account (`SignUpMode`); without it, or without
   * `mail`, only the admin does.
   */
  signUp?: () => SignUpMode;
  /**
   * The delivery of e-mail: confirming an address, a forgotten password, an
   * approved account. Without it no message is sent, nobody signs up and
   * nobody resets a password.
   */
  mail?: () => AccountMail | null;
  /** A captcha in front of signing up and of a forgotten password; null for none. */
  captcha?: () => CaptchaConfig | null;
};

/** The messages the accounts send. */
export type MailKind =
  /** Confirm the address after signing up or changing it. */
  | "verify"
  /** A link to set a new password. */
  | "reset"
  /** The admin approved the account. */
  | "approved"
  /** To the admin: an account with a confirmed address waits for approval. */
  | "pending";

/** A message as it goes out. */
export type MailMessage = { to: string; subject: string; text: string };

/** What the text of a message may name. */
export type MailValues = { name: string; username: string; url: string };

export type AccountMail = {
  /** Sends one message. An error is logged, never shown to the visitor. */
  send: (message: MailMessage) => Promise<void>;
  /** Subject and text of a message, in the language of the request when there is one. */
  compose: (
    kind: MailKind,
    values: MailValues,
    headers: Headers | null,
  ) => { subject: string; text: string };
  /** The address that hears of an account waiting for approval; null for none. */
  notify?: string | null;
};

/** A captcha: the service, its public site key and its secret key. */
export type CaptchaConfig = CaptchaWidget & { secretKey: string };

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

/** The path of Better Auth for signing up. */
const SIGN_UP = "/sign-up/email";

/** The path of Better Auth for asking for a link to a new password. */
const RESET_REQUEST = "/request-password-reset";

/** The page an approved account is pointed to in its message. */
const SIGN_IN_PAGE = "/sign-in";

/** The delivery of e-mail, or null. */
function mail(): AccountMail | null {
  return config().mail?.() ?? null;
}

/**
 * Who may create an account now. Signing up needs the delivery of e-mail,
 * since every account that signs itself up confirms its address.
 */
export function signUpMode(): SignUpMode {
  const mode = config().signUp?.() ?? "off";
  return mode !== "off" && mail() ? mode : "off";
}

/** What the pages need to know about signing up, a forgotten password and the captcha. */
export function selfService(): {
  signUp: SignUpMode;
  /** Whether a forgotten password can be reset by e-mail, and an address be changed. */
  mail: boolean;
  /** The widget of the captcha, without its secret; null for none. */
  captcha: CaptchaWidget | null;
} {
  const c = config().captcha?.() ?? null;
  return {
    signUp: signUpMode(),
    mail: mail() !== null,
    captcha: c ? { provider: c.provider, siteKey: c.siteKey } : null,
  };
}

/**
 * Sends a message in the background, so that the answer neither waits for
 * the mail server nor tells by its time whether an address exists. A
 * placeholder address is never written to.
 */
function deliver(
  kind: MailKind,
  to: string | null | undefined,
  values: MailValues,
  headers: Headers | null,
): void {
  const m = mail();
  if (!m || !to || isPlaceholderEmail(to)) return;
  const { subject, text } = m.compose(kind, values, headers);
  void m.send({ to, subject, text }).catch((error: unknown) => {
    console.error(`Mail (${kind}):`, error instanceof Error ? error.message : error);
  });
}

type MailUser = { name: string; email: string; username?: string | null };

const valuesOf = (user: MailUser, url: string): MailValues => ({
  name: user.name,
  username: user.username ?? "",
  url,
});

/** The address for the URL of a link in a message: the main address of the instance. */
function linkTo(pathname: string): string {
  return new URL(pathname, config().url().origin).href;
}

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
  const signUp = signUpMode();
  const delivery = mail() !== null;
  const check = c.captcha?.() ?? null;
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
    // Without a mode of signing up and the delivery of e-mail only the admin
    // creates accounts. An account that signs itself up confirms its address
    // before it can sign in; the accounts of the admin count as confirmed.
    emailAndPassword: {
      enabled: true,
      disableSignUp: signUp === "off",
      requireEmailVerification: signUp !== "off",
      minPasswordLength: LIMITS.password,
      revokeSessionsOnPasswordReset: true,
      ...(delivery
        ? {
            sendResetPassword: async ({ user, url: link }, request) => {
              deliver("reset", user.email, valuesOf(user, link), request?.headers ?? null);
            },
          }
        : {}),
    },
    emailVerification: {
      ...(delivery
        ? {
            sendVerificationEmail: async ({ user, url: link }, request) => {
              deliver("verify", user.email, valuesOf(user, link), request?.headers ?? null);
            },
          }
        : {}),
      autoSignInAfterVerification: false,
      // Once the address is confirmed, an account that waits hears nothing
      // more; the admin may hear of it.
      afterEmailVerification: async (user, request) => {
        const u = user as typeof user & { banReason?: string | null; username?: string | null };
        if (u.banReason !== PENDING_REASON) return;
        const notify = mail()?.notify;
        if (!notify) return;
        deliver(
          "pending",
          notify,
          valuesOf({ ...u, email: notify }, linkTo("/users")),
          request?.headers ?? null,
        );
      },
    },
    // An address can be set or changed only by confirming the new one.
    user: { changeEmail: { enabled: delivery } },
    databaseHooks: {
      user: {
        create: {
          // An account that signs itself up becomes a user; with approval it
          // waits, banned with its own reason, until an admin approves it.
          before: async (user, ctx) => {
            if (ctx?.path !== SIGN_UP) return;
            return {
              data: {
                ...user,
                role: DEFAULT_ROLE,
                banned: signUp === "approval",
                banReason: signUp === "approval" ? PENDING_REASON : null,
              },
            };
          },
        },
      },
    },
    // In production the library limits requests per address. Signing in has
    // its own, configurable limit: behind a proxy all readers share one
    // address, and the default (3 in 10 seconds) would break parallel browser
    // tests.
    rateLimit: {
      customRules: {
        "/sign-in/*": { window: 60, max: c.signInLimit?.() ?? SIGN_IN_LIMIT_DEFAULT },
        // Everything that sends a message: few per address, against floods of mail.
        [SIGN_UP]: { window: 60, max: 5 },
        [RESET_REQUEST]: { window: 60, max: 5 },
        "/send-verification-email": { window: 60, max: 5 },
        "/change-email": { window: 60, max: 5 },
        // Every page asks for the session; that only reads and is not counted.
        "/get-session": false,
      },
    },
    // Besides the limit per address: attempts per user name, so that many
    // addresses together cannot try many passwords for one account.
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === SIGN_UP) {
          checkSignUp(ctx.body);
          return;
        }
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
      // The library checks a user name before it lowers its case.
      username({ usernameValidator: (name) => USERNAME.test(name.toLowerCase()) }),
      admin({
        ac: access,
        roles: {
          admin: access.newRole(adminAc.statements),
          user: access.newRole(userAc.statements),
          agent: access.newRole(userAc.statements),
        },
        defaultRole: DEFAULT_ROLE,
        adminRoles: ["admin"],
        // The form recognizes an account that waits for approval by this text.
        bannedUserMessage: (user) =>
          user.banReason === PENDING_REASON ? PENDING_MESSAGE : "This account is banned.",
      }),
      passkey({ rpName: c.appName, rpID: url.hostname, origin: url.origin }),
      // Without rate limit: the library's default is ten requests a day.
      apiKey({ defaultPrefix: API_KEY_PREFIX, rateLimit: { enabled: false } }),
      // The captcha covers signing up and asking for a new password only.
      ...(check
        ? [
            captcha(
              check.provider === "turnstile"
                ? {
                    provider: "cloudflare-turnstile",
                    secretKey: check.secretKey,
                    endpoints: [SIGN_UP, RESET_REQUEST],
                  }
                : {
                    provider: "hcaptcha",
                    secretKey: check.secretKey,
                    siteKey: check.siteKey,
                    endpoints: [SIGN_UP, RESET_REQUEST],
                  },
            ),
          ]
        : []),
    ],
  });
}

/**
 * The rules of the application for signing up, beyond those of the library:
 * a name, a user name by `USERNAME` and a plain e-mail address.
 */
function checkSignUp(body: unknown): void {
  const b = (body ?? {}) as Record<string, unknown>;
  const bad = (message: string) => new APIError("BAD_REQUEST", { message, code: message });
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!name || name.length > LIMITS.name) throw bad("NAME_INVALID");
  if (typeof b.username !== "string" || !USERNAME.test(b.username.trim().toLowerCase())) {
    throw bad("USERNAME_INVALID");
  }
  const email = typeof b.email === "string" ? b.email.trim() : "";
  if (email.length > LIMITS.email || !EMAIL.test(email) || isPlaceholderEmail(email)) {
    throw bad("EMAIL_INVALID");
  }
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
 * The owner of a desktop application: the one person at the computer, who
 * is always its admin and never signs in. The application that shows the
 * pages in its own window adds the header `x-okf-owner` with a token to
 * every request of that window, a new token at every start, and hands the
 * same token to `configureOwner()`. A request with that header and token is
 * the owner; any other request is identified as usual. Without a token
 * (the web application) there is no owner.
 */
export const OWNER_HEADER = "x-okf-owner";

/** The user name of the owner's account. */
export const OWNER_USERNAME = "owner";

const OWNER_KEY = Symbol.for("okfmono.accounts.owner");
const ownerSlot = globalThis as unknown as Record<symbol, string | undefined>;

/** Names the token of the owner; null, or one shorter than a secret, means no owner. */
export function configureOwner(token: string | null): void {
  ownerSlot[OWNER_KEY] = token && token.length >= SECRET_MIN_LENGTH ? token : undefined;
}

/** Whether this process has an owner: a desktop application. */
export function hasOwner(): boolean {
  return ownerSlot[OWNER_KEY] !== undefined;
}

function isOwnerRequest(headers: Headers): boolean {
  const token = ownerSlot[OWNER_KEY];
  const given = headers.get(OWNER_HEADER);
  if (!token || !given) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Makes sure the owner's account exists, as an admin that is not banned, and
 * returns its id. Its password is random and known to nobody: the owner
 * never signs in with it.
 */
export async function ensureOwner(name: string): Promise<string> {
  await auth();
  const db = instance().db;
  const row = db
    .prepare("SELECT id, role, banned FROM user WHERE username = ?")
    .get(OWNER_USERNAME) as { id: string; role: string | null; banned: unknown } | undefined;
  if (row) {
    if (row.role !== "admin" || row.banned) {
      db.prepare("UPDATE user SET role = 'admin', banned = 0 WHERE id = ?").run(row.id);
    }
    return row.id;
  }
  const created = await createAccount({
    name: name.trim() || "Owner",
    username: OWNER_USERNAME,
    password: crypto.randomBytes(48).toString("base64url"),
    role: "admin",
  });
  return created.id;
}

/**
 * Who sends a request, or null for a guest. The owner of a desktop
 * application comes first, then an API key in the header `Authorization`;
 * otherwise the session cookie applies. Without configured accounts nobody
 * is signed in.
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
  if (isOwnerRequest(headers)) {
    const row = instance()
      .db.prepare("SELECT id, name, username, role, banned FROM user WHERE username = ?")
      .get(OWNER_USERNAME) as Row | undefined;
    return row ? asSignedIn(row, "owner") : null;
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
  "emailInvalid",
  "emailTaken",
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
  /** A real address for a forgotten password; omitted or empty, a placeholder. */
  email?: string;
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
  const given = input.email?.trim().toLowerCase() ?? "";
  if (
    given &&
    (given.length > LIMITS.email || !EMAIL.test(given) || isPlaceholderEmail(given))
  ) {
    throw new AccountRejected("emailInvalid");
  }
  if (given && instance().db.prepare("SELECT 1 FROM user WHERE email = ?").get(given)) {
    throw new AccountRejected("emailTaken");
  }
  const ctx = await a.$context;
  const user = await ctx.internalAdapter.createUser(
    {
      // The admin vouches for an address given here.
      email: given || emailFor(login),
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
  /** Signed up and waiting for an admin to approve it. */
  pending: boolean;
  /** The real e-mail address, or null for a placeholder. */
  email: string | null;
  /** Whether the address is confirmed. */
  emailVerified: boolean;
  createdAt: string;
  apiKeys: { id: string; name: string; start: string; createdAt: string }[];
};

/** All accounts with their API keys, ordered by name. Only for the user management. */
export async function listAccounts(): Promise<Account[]> {
  await auth();
  const db = instance().db;
  const users = db
    .prepare(
      "SELECT id, name, username, role, banned, banReason, email, emailVerified, createdAt FROM user",
    )
    .all() as (Row & {
    banReason: string | null;
    email: string;
    emailVerified: number | boolean;
    createdAt: string;
  })[];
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
      pending: Boolean(u.banned) && u.banReason === PENDING_REASON,
      email: isPlaceholderEmail(u.email) ? null : u.email,
      emailVerified: Boolean(u.emailVerified),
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
    .sort(
      (a, b) => Number(b.pending) - Number(a.pending) || a.name.localeCompare(b.name, "en"),
    );
}

/** The real e-mail address of an account, or null for a placeholder or no account. */
export async function accountEmail(id: string): Promise<string | null> {
  await auth();
  const row = instance().db.prepare("SELECT email FROM user WHERE id = ?").get(id) as
    { email: string } | undefined;
  return row && !isPlaceholderEmail(row.email) ? row.email : null;
}

/**
 * Approves an account that signed itself up and waits: it may sign in from
 * now on and hears of it by e-mail. Answers false if the account does not
 * wait. The caller has checked the permission.
 */
export async function approveAccount(id: string, headers: Headers | null): Promise<boolean> {
  const a = await auth();
  const row = instance()
    .db.prepare("SELECT name, username, email, banned, banReason FROM user WHERE id = ?")
    .get(id) as
    | {
        name: string;
        username: string | null;
        email: string;
        banned: number;
        banReason: string;
      }
    | undefined;
  if (!row?.banned || row.banReason !== PENDING_REASON) return false;
  const ctx = await a.$context;
  await ctx.internalAdapter.updateUser(id, {
    banned: false,
    banReason: null,
    banExpires: null,
  });
  deliver("approved", row.email, valuesOf(row, linkTo(SIGN_IN_PAGE)), headers);
  return true;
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
  // The owner of a desktop application stays an admin, whatever else there is.
  if (hasOwner() && account?.username === OWNER_USERNAME) {
    throw new AccountRejected("lastAdmin");
  }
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
