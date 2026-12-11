import { cookies } from "next/headers";
import { type EmbedView, isEmbedView } from "@okfmono/okf-react/embed-frame";

/** The cookie that keeps the view of the embeds a reader chose. */
export const EMBED_VIEW_COOKIE = "okf-embeds";

/**
 * How a reader sees the embeds of a page: set in ("resolved"), which is the
 * view until they choose, or as the links they are written as ("source").
 */
export async function getEmbedView(): Promise<EmbedView> {
  try {
    const chosen = (await cookies()).get(EMBED_VIEW_COOKIE)?.value;
    return isEmbedView(chosen) ? chosen : "resolved";
  } catch {
    return "resolved";
  }
}
