"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can } from "@okfmono/okf-accounts/roles";
import {
  type VisibilityLevel,
  isVisibilityLevel,
  setVisibility,
} from "@okfmono/okf-next/bundle-visibility";
import { currentVisitor } from "@okfmono/okf-next/session";
import { VISIBILITY_PATH } from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";

/** The prefix of a field of the form: `level:<key>`, the level of one bundle. */
const FIELD = "level:";

/**
 * What the admin does on `/settings/visibility`: the levels of the bundles
 * of the form, written at once to `visibility.json` of the data directory.
 * The action checks itself that the admin triggers it; Next.js checks the
 * origin of a server action. A request of anyone else, or with a field
 * that is no key or no level, changes nothing.
 */
export async function setVisibilityAction(data: FormData): Promise<void> {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !can(who.role, "users")) return;
  const changes = new Map<string, VisibilityLevel>();
  for (const [name, value] of data.entries()) {
    if (!name.startsWith(FIELD)) continue;
    if (!isVisibilityLevel(value)) redirect(`${VISIBILITY_PATH}?error=1`);
    changes.set(name.slice(FIELD.length), value);
  }
  try {
    setVisibility(changes);
  } catch (error) {
    console.error("Visibility:", error instanceof Error ? error.message : error);
    redirect(`${VISIBILITY_PATH}?error=1`);
  }
  revalidatePath("/", "layout");
  redirect(`${VISIBILITY_PATH}?saved=1`);
}
