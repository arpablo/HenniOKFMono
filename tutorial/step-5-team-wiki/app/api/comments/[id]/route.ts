import { commentRoute } from "@okfmono/okf-next/comments-route";
import { openAccounts } from "../../../accounts.ts";
import "../../../library.ts";

/** A reply to a comment, or archiving and reopening it. */
export const { PATCH } = commentRoute(openAccounts);
