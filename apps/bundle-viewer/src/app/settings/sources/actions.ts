"use server";

import { revalidatePath } from "next/cache";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import type { SourceState } from "@okfmono/okf-react/source-manager";
import { getTexts } from "../../../i18n/server";
import { SOURCES_PATH } from "../../../lib/addresses";
import { NotConfigured, readConfig } from "../../../lib/config";
import { ensureInstance } from "../../../lib/instance";
import { readChange } from "../../../lib/library";
import {
  SourceRejected,
  type EditableKind,
  deleteSource,
  saveSource,
} from "../../../lib/store";

/**
 * What the admin does on `/settings/sources`. Every action checks itself
 * that the admin triggers it; Next.js checks the origin of a server action.
 * Only `library.json` of the data directory is written, with the same
 * checks as when reading; a token never appears here, only the name of its
 * variable. The action waits until the library was read again.
 */

const value = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

async function asAdmin(run: () => string): Promise<SourceState> {
  await ensureInstance();
  const { t } = await getTexts();
  const who = await currentVisitor();
  if (!who || !can(who.role, "sources")) return { error: t.sourceSettings.refused };
  try {
    const ok = run();
    await readChange();
    revalidatePath(SOURCES_PATH);
    return { ok };
  } catch (error) {
    if (error instanceof SourceRejected || error instanceof NotConfigured) {
      return { error: t.sourceSettings.refused, detail: error.message };
    }
    console.error("Sources:", error instanceof Error ? error.message : error);
    return { error: t.sourceSettings.refused };
  }
}

/** Creates or changes a Git source or a web service. */
export async function saveSourceAction(_: SourceState, data: FormData): Promise<SourceState> {
  const { t } = await getTexts();
  const kind: EditableKind = value(data, "kind") === "service" ? "service" : "git";
  const fetched = { url: value(data, "url"), tokenVariable: value(data, "tokenVariable") };
  const input =
    kind === "service"
      ? fetched
      : {
          ...fetched,
          ref: value(data, "ref"),
          path: value(data, "path"),
          layout: value(data, "layout"),
        };
  const id = value(data, "id");
  const state = await asAdmin(() => {
    saveSource(readConfig(), kind, id, input);
    return t.sourceSettings.saved;
  });
  return state?.error ? { ...state, input: { id, ...input } } : state;
}

/** Deletes a source; its bundles leave with the next reading. */
export async function deleteSourceAction(_: SourceState, data: FormData): Promise<SourceState> {
  const { t } = await getTexts();
  return asAdmin(() => {
    deleteSource(readConfig(), value(data, "id"));
    return t.sourceSettings.deleted;
  });
}
