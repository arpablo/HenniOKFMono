import { syncRoute } from "@okfmono/okf-next/sync-route";
import { ensureInstance } from "../../lib/instance";
import { readSources } from "../../lib/library";

export const dynamic = "force-dynamic";

/** POST /sync: reads the sources anew, for a script with the instance token or the admin. */
export const { POST } = syncRoute({ prepare: ensureInstance, read: readSources });
