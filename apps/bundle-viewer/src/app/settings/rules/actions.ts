"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { RULES_PATH } from "../../../lib/addresses";
import { readConfig } from "../../../lib/config";
import { ensureInstance } from "../../../lib/instance";
import { setSharedRules } from "../../../lib/rules";

/**
 * What the admin does on `/settings/rules`: the bundle whose rules
 * count for all and the bundles left out of them. Only `rules.json` of the
 * data directory is written; no bundle is read again. The action checks itself
 * that the admin triggers it; a request of anyone else changes nothing.
 */
export async function setRulesAction(data: FormData): Promise<void> {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !can(who.role, "extensions")) return;
  let saved = false;
  try {
    saved = setSharedRules(
      readConfig(),
      String(data.get("shared") ?? "") || null,
      data.getAll("exempt").map(String),
    );
  } catch (error) {
    console.error("Rules:", error instanceof Error ? error.message : error);
  }
  if (!saved) redirect(`${RULES_PATH}?error=1`);
  revalidatePath("/", "layout");
  redirect(`${RULES_PATH}?saved=1`);
}
