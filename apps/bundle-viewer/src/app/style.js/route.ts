import { styleScriptRoute } from "@okfmono/okf-next/styles-route";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

/** The script that sets the style variant that applies on `html` before the first paint. */
export const { GET } = styleScriptRoute(ensureInstance);
