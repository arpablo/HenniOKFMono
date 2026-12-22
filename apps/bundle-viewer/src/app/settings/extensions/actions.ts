"use server";

import { revalidatePath } from "next/cache";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { EXTENSIONS_PATH } from "../../../lib/addresses";
import { readConfig } from "../../../lib/config";
import { switchExtension } from "../../../lib/extensions";
import { ensureInstance } from "../../../lib/instance";
import { readChange } from "../../../lib/library";

/**
 * What the admin does on `/settings/extensions`: switching one extension on
 * or off. The action checks itself that the admin triggers it; Next.js
 * checks the origin of a server action. Only `extensions.json` of the data
 * directory is written. The action waits until the library was read again and
 * the index built with the extensions that are on. A request of anyone else, or
 * for an extension that does not exist, changes nothing.
 */
export async function switchExtensionAction(data: FormData): Promise<void> {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !can(who.role, "extensions")) return;
  try {
    switchExtension(readConfig(), String(data.get("id") ?? ""), data.get("on") === "1");
  } catch (error) {
    console.error("Extensions:", error instanceof Error ? error.message : error);
    return;
  }
  await readChange();
  revalidatePath("/", "layout");
  revalidatePath(EXTENSIONS_PATH);
}
