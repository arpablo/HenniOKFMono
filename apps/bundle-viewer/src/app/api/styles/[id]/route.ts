import { customStyleRoute } from "@okfmono/okf-next/styles-route";
import { ensureInstance } from "../../../../lib/instance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Saving and deleting a custom style variant; only the admin. */
export const { PUT, DELETE } = customStyleRoute(ensureInstance);
