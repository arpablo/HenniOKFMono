import { setUpInstance } from "@okfmono/okf-next/instance";
import { dataDirectory } from "./config";

/**
 * Accounts and comments in `users/` of the data directory. `OKF_URL` is the
 * main address; without it the development server's address applies.
 */
/** The address while `OKF_URL` is missing: that of the development server. */
export const FALLBACK_URL = "http://localhost:3382";

export const ensureInstance = () =>
  setUpInstance({
    dataDirectory: dataDirectory(),
    appName: "OKF Bundle Library",
    fallbackUrl: FALLBACK_URL,
  });
