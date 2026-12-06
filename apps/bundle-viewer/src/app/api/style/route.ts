import { styleChoiceRoute } from "@okfmono/okf-next/styles-route";
import { ensureInstance } from "../../../lib/instance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The style variant that applies for everyone: reading for everyone, choosing for the admin. */
export const { GET, PUT } = styleChoiceRoute(ensureInstance);
