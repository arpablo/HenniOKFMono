import { setUpInstance } from "@okfmono/okf-next/instance";
import { LOCALE_COOKIE, localeOf, texts } from "../i18n/server";
import { dataDirectory } from "./config";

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

export const ensureInstance = () =>
  setUpInstance({
    dataDirectory: dataDirectory(),
    appName: "OKF Viewer",
    fallbackUrl: FALLBACK_URL,
    mailLabels,
  });
