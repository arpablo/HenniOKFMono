import { personalStyleRoute } from "@okfmono/okf-next/styles-route";
import { ensureInstance } from "../../../../lib/instance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The style variant a visitor chooses for himself, in a cookie: for signed-in accounts, and guests when the admin allows it. */
export const { PUT, DELETE } = personalStyleRoute(ensureInstance);
