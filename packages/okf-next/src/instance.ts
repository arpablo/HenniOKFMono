import path from "node:path";
import {
  SECRET_MIN_LENGTH,
  configureAccounts,
  countAccounts,
  setUpUsers,
} from "@okfmono/okf-accounts/users";
import { adoptPlaces } from "@okfmono/okf-comments/adopt";
import { configurePlaces } from "@okfmono/okf-comments/places";
import {
  bundleIdentity,
  pageAddressOf,
  pageAt,
  pageIdentity,
} from "@okfmono/okf-index/identity";
import { configureStyles } from "@okfmono/okf-styles/store";

/**
 * The configuration of accounts and comments from the environment, done
 * once at start. The accounts live in `users/` of the data directory of the
 * application (`OKF_DATA`), next to the index, and belong in the backup.
 *
 * - `OKF_URL`: the main address; passkeys are bound to its host. Without it
 *   the address of the development server applies.
 * - `OKF_AUTH_SECRET`: the session secret, at least 32 characters; without
 *   it one is generated in `users/secret`.
 * - `OKF_SIGN_IN_LIMIT`: sign-in attempts per minute and address.
 * - `OKF_SETUP_TOKEN`: the token that creates the first admin in the form of
 *   the page to sign in, while there is no account.
 * - `OKF_STYLE`: the style variant that applies while the admin has chosen
 *   none. The custom variants and the choice live in `styles/` of the data
 *   directory.
 * - `OKF_SYNC_TOKEN`: the instance token with which a script reads the
 *   sources anew at `POST /sync`, as bearer token.
 *
 * Comments and ratings hang on the lasting identity of a page, which the
 * index gives (`identityPlaces`); the application calls `adoptPlaces()` of
 * `@okfmono/okf-comments/adopt` after it built its index.
 */

/** The places of comments and ratings through the index: its lasting identities. */
export const identityPlaces = {
  identify: pageIdentity,
  identifyBundle: bundleIdentity,
  locate: pageAddressOf,
  exists: pageAt,
};

export const ENV = {
  url: "OKF_URL",
  authSecret: "OKF_AUTH_SECRET",
  signInLimit: "OKF_SIGN_IN_LIMIT",
  setupToken: "OKF_SETUP_TOKEN",
  style: "OKF_STYLE",
  syncToken: "OKF_SYNC_TOKEN",
} as const;

/** The directory of the accounts in the data directory. */
export const USERS_DIRECTORY = "users";

/** The directory of the custom style variants and of the choice in the data directory. */
export const STYLES_DIRECTORY = "styles";

type Env = Record<string, string | undefined>;

export type InstanceOptions = {
  /** The data directory of the application. */
  dataDirectory: string;
  /** The name of the application; it names the passkeys. */
  appName: string;
  /** The address while `OKF_URL` is missing, such as that of the development server. */
  fallbackUrl: string;
  env?: Env;
};

export type InstanceSetup = { state: "ready" | "no-account"; message?: string };

const value = (env: Env, name: string) => {
  const v = env[name]?.trim();
  return v ? v : null;
};

/** The main address: `OKF_URL` if it is an http(s) address, otherwise the fallback. */
export function mainUrl(fallbackUrl: string, env: Env = process.env): URL {
  const raw = value(env, ENV.url);
  try {
    const url = raw ? new URL(raw) : null;
    if (url && (url.protocol === "http:" || url.protocol === "https:")) return url;
  } catch {
    // An invalid address counts as missing.
  }
  return new URL(fallbackUrl);
}

/** The setup token, or null while it is not set. */
export function setupToken(env: Env = process.env): string | null {
  return value(env, ENV.setupToken);
}

/** The instance token of `POST /sync` for scripts, or null: then only a signed-in admin reads anew. */
export function syncToken(env: Env = process.env): string | null {
  return value(env, ENV.syncToken);
}

export function configureInstance(options: InstanceOptions): void {
  const env = options.env ?? process.env;
  configureAccounts({
    directory: () => path.join(options.dataDirectory, USERS_DIRECTORY),
    url: () => mainUrl(options.fallbackUrl, env),
    secret: () => {
      const s = value(env, ENV.authSecret);
      return s && s.length >= SECRET_MIN_LENGTH ? s : null;
    },
    signInLimit: () => {
      const n = Number(value(env, ENV.signInLimit));
      return Number.isInteger(n) && n >= 1 ? n : 30;
    },
    appName: options.appName,
  });
  configurePlaces(identityPlaces);
  configureStyles({
    directory: path.join(options.dataDirectory, STYLES_DIRECTORY),
    fallback: value(env, ENV.style),
  });
}

/**
 * The setup of the process. It lives on `globalThis`: Next.js loads this
 * module once per bundle (instrumentation, pages, actions, routes), and a
 * second setup would close the database the first one opened.
 */
const KEY = Symbol.for("okfmono.next.instance");
const slot = globalThis as unknown as Record<symbol, Promise<InstanceSetup> | null | undefined>;

/** Configures the accounts and creates their tables; once per process. */
export function setUpInstance(options: InstanceOptions): Promise<InstanceSetup> {
  slot[KEY] ??= (async (): Promise<InstanceSetup> => {
    configureInstance(options);
    await setUpUsers();
    // Where the index is there already, earlier records get their lasting identity.
    await adoptPlaces();
    if ((await countAccounts()) > 0) return { state: "ready" };
    const env = options.env ?? process.env;
    return {
      state: "no-account",
      message: setupToken(env)
        ? "There is no account yet: create the first admin on the page /sign-in with the setup token."
        : `There is no account yet: set ${ENV.setupToken} and create the first admin on the page /sign-in.`,
    };
  })().catch((error) => {
    slot[KEY] = null;
    throw error;
  });
  return slot[KEY];
}

/** Forgets that the setup ran; for tests. */
export function resetInstanceSetup(): void {
  slot[KEY] = null;
}
