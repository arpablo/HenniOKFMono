import { commentRoute } from "@okfmono/okf-next/comments-route";
import { ensureInstance } from "../../../../lib/instance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A reply to a comment, or archiving and reopening it. */
export const { PATCH } = commentRoute(ensureInstance);
