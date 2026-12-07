import { customStylesRoute } from "@okfmono/okf-next/styles-route";
import { ensureInstance } from "../../../lib/instance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The custom style variants, open to everyone. */
export const { GET } = customStylesRoute(ensureInstance);
