import { authRoute } from "@okfmono/okf-next/auth-route";
import { ensureInstance } from "../../../../lib/instance";

export const dynamic = "force-dynamic";

/** Signing in and out, the session, the password and passkeys, served by the library. */
export const { GET, POST } = authRoute(ensureInstance);
