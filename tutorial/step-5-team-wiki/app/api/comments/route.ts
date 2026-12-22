import { commentsRoute } from "@okfmono/okf-next/comments-route";
import { openAccounts } from "../../accounts.ts";
import { pageByRoute } from "../../library.ts";

/** The comments of a page, and writing one. */
export const { GET, POST } = commentsRoute(
  (bundle, route) => pageByRoute(bundle, route)?.title ?? null,
  openAccounts,
);
