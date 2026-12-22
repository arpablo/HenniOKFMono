import { authRoute } from "@okfmono/okf-next/auth-route";
import { openAccounts } from "../../../accounts.ts";

/** Signing in and out, the session, the password and passkeys. */
export const { GET, POST } = authRoute(openAccounts);
