"use server";

import { revalidatePath } from "next/cache";
import { can } from "@okfmono/okf-accounts/roles";
import { setGuestAccess } from "@okfmono/okf-next/guest-access";
import { isDesktop } from "@okfmono/okf-next/instance";
import { currentVisitor } from "@okfmono/okf-next/session";
import { VIEWER_PATH } from "../../../lib/addresses";
import { readConfig } from "../../../lib/config";
import { setIconHeight } from "../../../lib/display";
import { changesIndex, switchExtension } from "../../../lib/extensions";
import { ensureInstance } from "../../../lib/instance";
import { readChange } from "../../../lib/library";

/*
 * What the admin does on `/settings/viewer`. Each action checks itself that
 * the admin triggers it; Next.js checks the origin of a server action. A
 * request of anyone else, or for something that does not exist, changes
 * nothing.
 */

/**
 * Allows guests one option of `GUEST_OPTIONS` or takes it back. Only
 * `access.json` of the data directory is written.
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
  revalidatePath(VIEWER_PATH);
}

/**
 * Switches one extension or feature on or off. Only `extensions.json` of the data
 * directory is written. The action waits until the library was read again and
 * the index built with the extensions that are on. A feature needs neither, save the one
 * that says against which version of OKF the bundles are checked.
 */
export async function switchExtensionAction(data: FormData): Promise<void> {
  await ensureInstance();
  if (!(await changesTheViewer())) return;
  const id = String(data.get("id") ?? "");
  try {
    switchExtension(readConfig(), id, data.get("on") === "1");
  } catch (error) {
    console.error("Extensions:", error instanceof Error ? error.message : error);
    return;
  }
  if (changesIndex(id)) await readChange();
  revalidatePath("/", "layout");
  revalidatePath(VIEWER_PATH);
}

/**
 * Sets up to which height an image in a sentence stays in its line. Only
 * `display.json` of the data directory is written; the bundles are not read
 * again.
 */
export async function setIconHeightAction(data: FormData): Promise<void> {
  await ensureInstance();
  if (!(await changesTheViewer())) return;
  if (!setIconHeight(readConfig(), String(data.get("iconHeight") ?? ""))) return;
  revalidatePath("/", "layout");
  revalidatePath(VIEWER_PATH);
}

/** The admin, or on the desktop the one person, who never signs in. */
async function changesTheViewer(): Promise<boolean> {
  if (isDesktop()) return true;
  const who = await currentVisitor();
  return !!who && can(who.role, "extensions");
}
