import { setUpInstance } from "@okfmono/okf-next/instance";
import { dataDirectory } from "./config";

/**
 * Accounts and comments in `users/` of the data directory. `OKF_URL` is the
 * main address; without it the development server's address applies.
 */
export const ensureInstance = () =>
  setUpInstance({
    dataDirectory: dataDirectory(),
    appName: "OKF Bundle Library",
    fallbackUrl: "http://localhost:3382",
  });
