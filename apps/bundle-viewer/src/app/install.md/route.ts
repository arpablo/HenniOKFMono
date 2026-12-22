import { baseAddress } from "@okfmono/okf-next/contract";
import { installGuide } from "../../lib/install-guide";

export const dynamic = "force-dynamic";

/** GET /install.md: how a language model installs a viewer on the computer of its user. Open. */
export function GET(request: Request): Response {
  return new Response(installGuide(baseAddress(request)), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}
