"use server";

import { revalidatePath } from "next/cache";
import { can } from "@okfmono/okf-accounts/roles";
import { setGuestAccess } from "@okfmono/okf-next/guest-access";
import { currentVisitor } from "@okfmono/okf-next/session";
import { ACCESS_PATH } from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";

/**
 * What the admin does on `/settings/access`: allowing guests one option of
 * `GUEST_OPTIONS` or taking it back. The action checks itself that the
 * admin triggers it; Next.js checks the origin of a server action. Only
 * `access.json` of the data directory is written. A request of anyone else,
 * or for an option that does not exist, changes nothing.
 */
export async function setGuestAccessAction(data: FormData): Promise<void> {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !can(who.role, "users")) return;
  try {
    setGuestAccess(String(data.get("option") ?? ""), data.get("allowed") === "1");
  } catch (error) {
    console.error("Guests:", error instanceof Error ? error.message : error);
    return;
  }
  revalidatePath("/", "layout");
  revalidatePath(ACCESS_PATH);
}
