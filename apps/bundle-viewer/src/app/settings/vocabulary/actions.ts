"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { VOCABULARY_PATH } from "../../../lib/addresses";
import { readConfig } from "../../../lib/config";
import { ensureInstance } from "../../../lib/instance";
import { setSharedVocabulary } from "../../../lib/vocabulary";

/**
 * What the admin does on `/settings/vocabulary`: the bundle of the shared
 * vocabulary and the bundles left out of it. Only `vocabulary.json` of the
 * data directory is written; no bundle is read again. The action checks itself
 * that the admin triggers it; a request of anyone else changes nothing.
 */
export async function setVocabularyAction(data: FormData): Promise<void> {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !can(who.role, "extensions")) return;
  let saved = false;
  try {
    saved = setSharedVocabulary(
      readConfig(),
      String(data.get("shared") ?? "") || null,
      data.getAll("exempt").map(String),
    );
  } catch (error) {
    console.error("Vocabulary:", error instanceof Error ? error.message : error);
  }
  if (!saved) redirect(`${VOCABULARY_PATH}?error=1`);
  revalidatePath("/", "layout");
  redirect(`${VOCABULARY_PATH}?saved=1`);
}
