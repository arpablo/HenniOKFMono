import os from "node:os";
import path from "node:path";
import {
  SECRET_MIN_LENGTH,
  configureAccounts,
  configureOwner,
  countAccounts,
  ensureOwner,
  setUpUsers,
} from "@okfmono/okf-accounts/users";
import { type LimitsConfig, configureLimits } from "@okfmono/okf-accounts/limits";
import { adoptPlaces } from "@okfmono/okf-comments/adopt";
import { configurePlaces } from "@okfmono/okf-comments/places";
import {
  bundleIdentity,
  pageAddressOf,
  pageAt,
  pageIdentity,
} from "@okfmono/okf-index/identity";
import { hiddenBundles } from "@okfmono/okf-index/read";
import { configureStyles } from "@okfmono/okf-styles/store";
import {
  type CaptchaProvider,
  type SignUpMode,
  configureGuests,
  isSignUpMode,
} from "@okfmono/okf-accounts/roles";
import { type CaptchaConfig } from "@okfmono/okf-accounts/users";
import { okfEn } from "@okfmono/okf-react/labels-en";
import {
  STRICT_ENV,
  configureVisibility,
  installAudience,
  isStrict,
} from "./bundle-visibility";
import { configureGuestAccess, readGuestAccess } from "./guest-access";
import { type MailLabels, smtpFromEnv, smtpMail } from "./mail";

/**
 * The configuration of accounts and comments from the environment, done
 * once at start. The accounts live in `users/` of the data directory of the
 * application (`OKF_DATA`), next to the index, and belong in the backup.
 *
 * - `OKF_URL`: the main address; passkeys are bound to its host. Without it
 *   the address of the development server applies.
 * - `OKF_AUTH_SECRET`: the session secret, at least 32 characters; without
 *   it one is generated in `users/secret`.
 * - `OKF_TRUSTED_ORIGINS`: further origins from which a browser may sign
 *   in, separated by commas; without it only the origin of `OKF_URL` is
 *   trusted.
 * - `OKF_SIGN_IN_LIMIT`: sign-in attempts per minute and address.
 * - `OKF_ACCOUNT_SIGN_IN_LIMIT`, `OKF_MCP_LIMIT`, `OKF_COMMENT_LIMIT`,
 *   `OKF_SYNC_LIMIT`, `OKF_UPLOAD_LIMIT`: the request limits per minute of
 *   `@okfmono/okf-accounts/limits` (per user name, per agent account, per
 *   account, per instance, per account); without them its defaults apply.
 * - `OKF_SETUP_TOKEN`: the token that creates the first admin in the form of
 *   the page to sign in, while there is no account.
 * - `OKF_STYLE`: the style variant that applies while the admin has chosen
 *   none. The custom variants and the choice live in `styles/` of the data
 *   directory.
 * - `VISIBILITY_STRICT`: `true` makes the installation strict: a new bundle
 *   is seen by the admins only, until an admin releases it. Without it a
 *   new bundle is seen by everyone, until an admin hides it.
 * - `OKF_SYNC_TOKEN`: the instance token with which a script reads the
 *   sources anew at `POST /sync`, as bearer token.
 * - `OKF_SIGN_UP`: who may create an account: `off` (only the admin, the
 *   default), `approval` (anyone with a confirmed e-mail address, after the
 *   approval of an admin) or `open` (anyone with a confirmed address). It
 *   needs the delivery of e-mail of `./mail` (`OKF_SMTP_HOST` and more);
 *   without it signing up stays off.
 * - `OKF_CAPTCHA`, `OKF_CAPTCHA_SITE_KEY`, `OKF_CAPTCHA_SECRET`: a captcha
 *   in front of signing up and a forgotten password: `turnstile`
 *   (Cloudflare) or `hcaptcha`, with the two keys of the service.
 * - `OKF_MODE`: `desktop` when the application runs inside the desktop
 *   application (`apps/desktop`). There the person at the computer is the
 *   owner and always the admin; `OKF_OWNER_TOKEN` is the token the window
 *   sends with every request (`configureOwner()` of
 *   `@okfmono/okf-accounts/users`). Signing up is off, and the pages to sign
 *   in are not served.
 *
 * What a guest may beyond reading, reading the comments and choosing a
 * style variant, the admin decides in `access.json` of the data directory
 * (`./guest-access`); without it only signed-in accounts may. Which bundles
 * guests and signed-in accounts see, the admin decides in `visibility.json`
 * (`./bundle-visibility`); a bundle the admin has not set is seen by
 * everyone, by the admins only with `VISIBILITY_STRICT=true`.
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
  hidden: hiddenBundles,
};

export const ENV = {
  url: "OKF_URL",
  authSecret: "OKF_AUTH_SECRET",
  signInLimit: "OKF_SIGN_IN_LIMIT",
  trustedOrigins: "OKF_TRUSTED_ORIGINS",
  accountSignInLimit: "OKF_ACCOUNT_SIGN_IN_LIMIT",
  mcpLimit: "OKF_MCP_LIMIT",
  commentLimit: "OKF_COMMENT_LIMIT",
  syncLimit: "OKF_SYNC_LIMIT",
  uploadLimit: "OKF_UPLOAD_LIMIT",
  setupToken: "OKF_SETUP_TOKEN",
  style: "OKF_STYLE",
  syncToken: "OKF_SYNC_TOKEN",
  signUp: "OKF_SIGN_UP",
  captcha: "OKF_CAPTCHA",
  captchaSiteKey: "OKF_CAPTCHA_SITE_KEY",
  captchaSecret: "OKF_CAPTCHA_SECRET",
  visibilityStrict: STRICT_ENV,
  mode: "OKF_MODE",
  ownerToken: "OKF_OWNER_TOKEN",
} as const;

/** Whether the environment asks for the desktop mode with a token of the owner. */
export function desktopFromEnv(env: Env = process.env): boolean {
  const token = value(env, ENV.ownerToken);
  return value(env, ENV.mode)?.toLowerCase() === "desktop" && !!token && token.length >= 32;
}

const DESKTOP = Symbol.for("okfmono.next.desktop");
const desktopSlot = globalThis as unknown as Record<symbol, boolean | undefined>;

/**
 * The configuration of the MCP server over stdio for a client such as
 * Claude Code, as the desktop application starts it: the binary of the
 * application as plain Node (`OKF_DESKTOP_COMMAND`) with the script
 * `OKF_DESKTOP_MCP`, on the data directory `OKF_DATA`. The main process of
 * the desktop application sets the three. `<key>` stands for the API key.
 */
export function stdioConfig(env: Env = process.env): string {
  const server: Record<string, unknown> = {
    command: value(env, "OKF_DESKTOP_COMMAND") ?? "<OKF Viewer>",
    args: [value(env, "OKF_DESKTOP_MCP") ?? "<mcp-stdio.cjs>"],
    env: {
      ELECTRON_RUN_AS_NODE: "1",
      ...(value(env, "OKF_DATA") ? { OKF_DATA: value(env, "OKF_DATA") } : {}),
      OKF_API_KEY: "<key>",
    },
  };
  return JSON.stringify({ mcpServers: { "okf-viewer": server } }, null, 2);
}

/** Whether the application runs as a desktop application, as `configureInstance()` found. */
export function isDesktop(): boolean {
  return desktopSlot[DESKTOP] ?? desktopFromEnv();
}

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
  /**
   * The labels of the language of a request, for the texts of e-mails;
   * omitted, English. Without a request (`null`) the default language.
   */
  mailLabels?: (headers: Headers | null) => MailLabels;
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

/** The further trusted origins of `OKF_TRUSTED_ORIGINS`, as written. */
export function extraOrigins(env: Env = process.env): string[] {
  return (value(env, ENV.trustedOrigins) ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** The request limits of the environment; an absent or invalid value keeps the default. */
export function limitsFromEnv(env: Env = process.env): LimitsConfig {
  const n = (name: string) => {
    const v = Number(value(env, name));
    return Number.isInteger(v) && v >= 1 ? v : undefined;
  };
  return {
    accountSignIn: n(ENV.accountSignInLimit),
    mcp: n(ENV.mcpLimit),
    comments: n(ENV.commentLimit),
    sync: n(ENV.syncLimit),
    uploads: n(ENV.uploadLimit),
  };
}

/** The setup token, or null while it is not set. */
export function setupToken(env: Env = process.env): string | null {
  return value(env, ENV.setupToken);
}

/** The instance token of `POST /sync` for scripts, or null: then only a signed-in admin reads anew. */
export function syncToken(env: Env = process.env): string | null {
  return value(env, ENV.syncToken);
}

/** The mode of signing up as written in `OKF_SIGN_UP`; anything else is `off`. */
export function signUpFromEnv(env: Env = process.env): SignUpMode {
  const v = value(env, ENV.signUp)?.toLowerCase();
  return isSignUpMode(v) ? v : "off";
}

/** The captcha of the environment, or null while the service or a key is missing. */
export function captchaFromEnv(env: Env = process.env): CaptchaConfig | null {
  const raw = value(env, ENV.captcha)?.toLowerCase();
  const provider: CaptchaProvider | null =
    raw === "turnstile" || raw === "hcaptcha" ? raw : null;
  const siteKey = value(env, ENV.captchaSiteKey);
  const secretKey = value(env, ENV.captchaSecret);
  return provider && siteKey && secretKey ? { provider, siteKey, secretKey } : null;
}

export function configureInstance(options: InstanceOptions): void {
  const env = options.env ?? process.env;
  const smtp = smtpFromEnv(env);
  const mail = smtp
    ? smtpMail(smtp, { appName: options.appName, labels: options.mailLabels ?? (() => okfEn) })
    : null;
  const desktop = desktopFromEnv(env);
  desktopSlot[DESKTOP] = desktop;
  configureOwner(desktop ? value(env, ENV.ownerToken) : null);
  const signUp = desktop ? "off" : signUpFromEnv(env);
  if (signUp !== "off" && !mail) {
    console.warn(
      `${ENV.signUp}=${signUp} needs the delivery of e-mail (OKF_SMTP_HOST and a sender); signing up stays off.`,
    );
  }
  configureAccounts({
    directory: () => path.join(options.dataDirectory, USERS_DIRECTORY),
    url: () => mainUrl(options.fallbackUrl, env),
    trustedOrigins: () => extraOrigins(env),
    secret: () => {
      const s = value(env, ENV.authSecret);
      return s && s.length >= SECRET_MIN_LENGTH ? s : null;
    },
    signInLimit: () => {
      const n = Number(value(env, ENV.signInLimit));
      return Number.isInteger(n) && n >= 1 ? n : 30;
    },
    appName: options.appName,
    signUp: () => signUp,
    mail: () => mail,
    captcha: () => captchaFromEnv(env),
  });
  configureLimits(limitsFromEnv(env));
  configurePlaces(identityPlaces);
  configureStyles({
    directory: path.join(options.dataDirectory, STYLES_DIRECTORY),
    fallback: value(env, ENV.style),
  });
  configureGuestAccess(options.dataDirectory);
  configureVisibility(options.dataDirectory, {
    strict: isStrict(value(env, ENV.visibilityStrict)),
  });
  installAudience();
  configureGuests(readGuestAccess);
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
    if (isDesktop()) {
      await ensureOwner(os.userInfo().username);
      return { state: "ready" };
    }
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
