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
import { VISIBILITY_PATH, bundleAddress } from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";

/** The prefix of a field of the form: `level:<key>`, the level of one bundle. */
const FIELD = "level:";

/**
 * Where the admin returns: the start page of the bundle named in the field
 * `from`, when the form stands there, else `/settings/visibility`. Only a
 * slug is taken, never an address.
 */
function back(data: FormData, outcome: "saved" | "error"): string {
  const from = data.get("from");
  if (typeof from === "string" && from && from.length < 256)
    return `${bundleAddress(from)}?visibility=${outcome}#manage`;
  return `${VISIBILITY_PATH}?${outcome}=1`;
}

/**
 * What the admin does on `/settings/visibility`, or for one bundle on its
 * start page: the levels of the bundles of the form, written at once to `visibility.json` of the data directory.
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
    if (!isVisibilityLevel(value)) redirect(back(data, "error"));
    changes.set(name.slice(FIELD.length), value);
  }
  try {
    setVisibility(changes);
  } catch (error) {
    console.error("Visibility:", error instanceof Error ? error.message : error);
    redirect(back(data, "error"));
  }
  revalidatePath("/", "layout");
  redirect(back(data, "saved"));
}
