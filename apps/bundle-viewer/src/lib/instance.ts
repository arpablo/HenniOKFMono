import { accountsDb } from "@okfmono/okf-accounts/users";
import { setUpInstance } from "@okfmono/okf-next/instance";
import { LOCALE_COOKIE, localeOf, texts } from "../i18n/server";
import { dataDirectory } from "./config";
import "./shipped-layouts";

/** The language of a request for an e-mail: the chosen one, else the browser's. */
function mailLabels(headers: Headers | null) {
  const cookie = headers?.get("cookie") ?? "";
  const chosen = cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=(en|de)(?:;|$)`))?.[1];
  return texts(
    chosen === "de" || chosen === "en"
      ? chosen
      : localeOf(headers?.get("accept-language") ?? null),
  );
}

/**
 * Accounts and comments in `users/` of the data directory. `OKF_URL` is the
 * main address; without it the development server's address applies.
 */
/** The address while `OKF_URL` is missing: that of the development server. */
export const FALLBACK_URL = "http://localhost:3382";

export const ensureInstance = async () => {
  const setup = await setUpInstance({
    dataDirectory: dataDirectory(),
    appName: "OKF Viewer",
    fallbackUrl: FALLBACK_URL,
    mailLabels,
  });
  await forgetReadingHistory();
  return setup;
};

const FORGOTTEN = Symbol.for("okfmono.viewer.reading-history-forgotten");
const forgottenSlot = globalThis as unknown as Record<symbol, Promise<void> | undefined>;

/**
 * An earlier version kept a reading history per account in the database
 * of the accounts. The viewer no longer has one; its tables go, once per
 * start, so that no record of what someone read stays behind.
 */
function forgetReadingHistory(): Promise<void> {
  return (forgottenSlot[FORGOTTEN] ??= accountsDb()
    .then((db) => {
      db.exec("DROP TABLE IF EXISTS reading_entry; DROP TABLE IF EXISTS reading_opt_in;");
    })
    .catch((error: unknown) => {
      console.error("Removing the reading history failed:", error);
    }));
}
