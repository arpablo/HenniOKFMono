"use server";

import { revalidatePath } from "next/cache";
import { can } from "@okfmono/okf-accounts/roles";
import { isDesktop } from "@okfmono/okf-next/instance";
import { currentVisitor } from "@okfmono/okf-next/session";
import { getTexts } from "../i18n/server";
import { readConfig } from "../lib/config";
import { ensureInstance } from "../lib/instance";
import { readSoon } from "../lib/library";
import { SourceRejected, saveLocalSource, seedExamples } from "../lib/store";

/**
 * What the owner of the desktop application does with its file dialog and
 * on its first start. Both actions exist only in the desktop mode: the web
 * application never takes a path of its server from a form.
 */

export type DesktopState = { ok: string } | { error: string; detail?: string } | null;

async function asOwner(run: () => void): Promise<DesktopState> {
  await ensureInstance();
  const { t } = await getTexts();
  const who = await currentVisitor();
  if (!isDesktop() || !who || !can(who.role, "sources")) return { error: t.desktop.failed };
  try {
    run();
    readSoon();
    revalidatePath("/", "layout");
    return { ok: t.desktop.added };
  } catch (error) {
    if (error instanceof SourceRejected)
      return { error: t.desktop.failed, detail: error.message };
    console.error("Desktop:", error instanceof Error ? error.message : error);
    return { error: t.desktop.failed };
  }
}

/** Adds a directory or a zip file the owner chose in the file dialog. */
export async function addLocalSourceAction(file: string): Promise<DesktopState> {
  return asOwner(() => {
    if (typeof file !== "string" || !file.trim()) throw new SourceRejected(400, "No path.");
    saveLocalSource(readConfig(), file);
  });
}

/** Puts the examples in place of the empty library. */
export async function loadExamplesAction(): Promise<DesktopState> {
  return asOwner(() => {
    const examples = process.env.OKF_DESKTOP_EXAMPLES?.trim();
    if (!examples) throw new SourceRejected(404, "The application has no examples.");
    seedExamples(readConfig(), examples);
  });
}
