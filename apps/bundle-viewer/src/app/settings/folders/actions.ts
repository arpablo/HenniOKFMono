"use server";

import { revalidatePath } from "next/cache";
import { hit } from "@okfmono/okf-accounts/limits";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { knownStyle } from "@okfmono/okf-styles/store";
import { format } from "@okfmono/okf-react/i18n";
import type { FolderState } from "@okfmono/okf-react/folder-manager";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import { getTexts } from "../../../i18n/server";
import { FOLDERS_PATH } from "../../../lib/addresses";
import { type Config, NotConfigured, readConfig } from "../../../lib/config";
import {
  FolderRejected,
  createFolder,
  deleteFolder,
  describeFolder,
  moveFolder,
  removeFolderBundle,
  removeFolderImage,
  renameFolder,
  setFolderBundles,
  setFolderImage,
  setFolderLayout,
  setLibraryTitle,
} from "../../../lib/folder-store";
import { ensureInstance } from "../../../lib/instance";
import { currentLibrary, readChange } from "../../../lib/library";

/**
 * What the admin does on `/settings/folders`. Every action checks itself
 * that the admin triggers it; Next.js checks the origin of a server action.
 * Only the list `folders` of `library.json` is written; the action waits
 * until the library was read again. After saving it says in one sentence what
 * happened, or why not, with the English reason.
 */

const value = (data: FormData, name: string) => String(data.get(name) ?? "");

async function asAdmin(
  before: FolderState,
  run: (config: Config, t: OkfLabels) => string | Promise<string>,
  extra: Partial<NonNullable<FolderState>> = {},
): Promise<FolderState> {
  await ensureInstance();
  const { t } = await getTexts();
  const who = await currentVisitor();
  if (!who || !can(who.role, "folders")) return { error: t.folderSettings.refused };
  try {
    const ok = await run(readConfig(), t);
    await readChange();
    revalidatePath("/", "layout");
    return { ok, done: (before?.done ?? 0) + 1, ...extra };
  } catch (error) {
    if (error instanceof FolderRejected || error instanceof NotConfigured) {
      return { error: t.folderSettings.refused, detail: error.message };
    }
    console.error("Folders:", error instanceof Error ? error.message : error);
    return { error: t.folderSettings.refused };
  }
}

export async function createFolderAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) => {
    const f = createFolder(config, value(data, "name"), value(data, "parent"));
    return format(t.folderSettings.created, { name: f.name });
  });
}

export async function setTitleAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) =>
    setLibraryTitle(config, value(data, "title")) === null
      ? t.folderSettings.titleCleared
      : t.folderSettings.titleSaved,
  );
}

export async function renameFolderAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) => {
    renameFolder(config, value(data, "id"), value(data, "name"));
    return t.folderSettings.renamed;
  });
}

export async function describeFolderAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) =>
    describeFolder(config, value(data, "id"), value(data, "description")) === null
      ? t.folderSettings.descriptionRemoved
      : t.folderSettings.descriptionSaved,
  );
}

export async function moveFolderAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) => {
    moveFolder(config, value(data, "id"), value(data, "parent"));
    return t.folderSettings.moved;
  });
}

export async function setImageAction(before: FolderState, data: FormData) {
  // Uploads are limited per account before the file is read.
  await ensureInstance();
  const who = await currentVisitor();
  if (who && !hit("uploads", who.id).ok) {
    const { t } = await getTexts();
    return {
      error: t.folderSettings.refused,
      detail: "Too many uploads; please wait a minute.",
    };
  }
  const file = data.get("image");
  const bytes =
    file instanceof File ? new Uint8Array(await file.arrayBuffer()) : new Uint8Array();
  return asAdmin(before, (config, t) => {
    setFolderImage(config, value(data, "id"), bytes);
    return t.folderSettings.imageSaved;
  });
}

export async function removeImageAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) => {
    removeFolderImage(config, value(data, "id"));
    return t.folderSettings.imageRemoved;
  });
}

export async function setLayoutAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) =>
    setFolderLayout(config, value(data, "id"), value(data, "layout"), knownStyle) === null
      ? t.folderSettings.layoutRemoved
      : t.folderSettings.layoutSaved,
  );
}

export async function setBundlesAction(before: FolderState, data: FormData) {
  return asAdmin(before, async (config, t) => {
    const known = new Set((await currentLibrary()).bundles.map((b) => b.slug));
    const n = setFolderBundles(
      config,
      value(data, "id"),
      data.getAll("bundle").map(String),
      known,
    );
    return n === 1
      ? t.folderSettings.bundlesSavedOne
      : format(t.folderSettings.bundlesSaved, { n });
  });
}

export async function removeBundleAction(before: FolderState, data: FormData) {
  return asAdmin(before, (config, t) => {
    removeFolderBundle(config, value(data, "id"), value(data, "slug"));
    return t.folderSettings.bundleRemoved;
  });
}

export async function deleteFolderAction(before: FolderState, data: FormData) {
  return asAdmin(
    before,
    (config, t) => {
      const n = deleteFolder(config, value(data, "id"));
      return n === 1 ? t.folderSettings.deletedOne : format(t.folderSettings.deleted, { n });
    },
    { next: FOLDERS_PATH },
  );
}
