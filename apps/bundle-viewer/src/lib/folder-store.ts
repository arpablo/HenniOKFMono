import fs from "node:fs";
import path from "node:path";
import { slugify } from "@okfmono/okf/slug";
import type { Config } from "./config";
import { FOLDER_LIMITS, type Folder, checkFolders, outlineFolders } from "./folders";
import { imageType } from "./images";
import { readStoredText, writeWhole } from "./store";

/**
 * The folders of `library.json` as the admin changes them on
 * `/settings/folders`: create, rename, describe, move, choose the bundles, remove a
 * bundle that left the library, set or remove a cover image or a layout, delete with
 * the subfolders; and the title of the library. Only the list `folders`
 * (or the field `title`) is written; every other field
 * stays as it stands. A faulty entry stays as it stands too, and a change
 * is refused when it would add a fault the list did not have; the reason
 * stays English. An uploaded cover image lies in `folder-images/` of the
 * data directory, named by the application.
 */

export class FolderRejected extends Error {
  constructor(
    public status: 400 | 404 | 409 | 413,
    reason: string,
  ) {
    super(reason);
  }
}

/** The directory of the uploaded cover images in the data directory. */
export const FOLDER_IMAGES = "folder-images";

/** The largest cover image; the route serves no larger one. */
export const FOLDER_IMAGE_BYTES = 10 * 1024 * 1024;

/** A file name as only the application gives it: `<id>-<time>.<extension>`. */
const IMAGE_FILE = /^[a-z0-9-]{1,40}-\d{1,16}\.(jpg|png|webp)$/;

const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Stored = {
  raw: Record<string, unknown>;
  /** The entries as they stand, faulty ones included. */
  entries: unknown[];
  folders: Folder[];
  errors: string[];
};

/** The folders as they stand, with the faults of the list. */
export function storedFolders(config: Config): Stored {
  let raw: unknown;
  try {
    raw = JSON.parse(readStoredText(config));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    throw new FolderRejected(
      409,
      code ? `The library cannot be read: ${code}.` : "library.json is not JSON.",
    );
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new FolderRejected(409, "library.json is a JSON object.");
  }
  const obj = raw as Record<string, unknown>;
  const entries = obj.folders === undefined ? [] : outlineFolders(obj.folders);
  if (!Array.isArray(entries)) throw new FolderRejected(409, '"folders" is a list.');
  const checked = checkFolders(entries);
  return { raw: obj, entries, folders: checked.folders, errors: checked.errors };
}

function entryOf(f: Folder) {
  return {
    id: f.id,
    name: f.name,
    ...(f.description ? { description: f.description } : {}),
    ...(f.parent ? { parent: f.parent } : {}),
    ...(f.image ? { image: f.image } : {}),
    ...(f.layout ? { layout: f.layout } : {}),
    bundles: f.bundles,
  };
}

const idOf = (entry: unknown) =>
  entry && typeof entry === "object" ? (entry as { id?: unknown }).id : undefined;

/**
 * Applies a change to the good folders and writes the list: changed folders
 * stay in their place, deleted ones leave, new ones come last, faulty
 * entries stay. Refused when the result has a fault the list did not have.
 */
function change(config: Config, run: (folders: Folder[]) => Folder[]): Folder[] {
  const stored = storedFolders(config);
  const next = run(stored.folders.map((f) => ({ ...f, bundles: [...f.bundles] })));
  const good = new Set(stored.folders.map((f) => f.id));
  const byId = new Map(next.map((f) => [f.id, f]));
  const placed = new Set<string>();
  const entries: unknown[] = [];
  for (const entry of stored.entries) {
    const id = idOf(entry);
    if (typeof id === "string" && good.has(id)) {
      const f = byId.get(id);
      if (f) {
        entries.push(entryOf(f));
        placed.add(id);
      }
    } else entries.push(entry);
  }
  for (const f of next) if (!placed.has(f.id)) entries.push(entryOf(f));
  const before = new Set(stored.errors);
  const added = checkFolders(entries).errors.find((e) => !before.has(e));
  if (added) throw new FolderRejected(409, added);
  writeWhole(config.file, `${JSON.stringify({ ...stored.raw, folders: entries }, null, 2)}\n`);
  return next;
}

/** The longest title of the library, as `parseLibraryFile` takes it. */
export const TITLE_LENGTH = 120;

/**
 * Sets the title of the library, or removes it when the text is empty: then
 * the application shows its own name. Only the field `title` is written.
 */
export function setLibraryTitle(config: Config, raw: string): string | null {
  const title = raw.trim();
  if (title.length > TITLE_LENGTH || /[\r\n]/.test(title)) {
    throw new FolderRejected(
      400,
      `The title has at most ${TITLE_LENGTH} characters on one line.`,
    );
  }
  const stored = storedFolders(config);
  const next: Record<string, unknown> = { ...stored.raw };
  if (title) next.title = title;
  else delete next.title;
  writeWhole(config.file, `${JSON.stringify(next, null, 2)}\n`);
  return title || null;
}

function find(folders: Folder[], id: string): Folder {
  const f = folders.find((x) => x.id === id);
  if (!f) throw new FolderRejected(404, "There is no such folder.");
  return f;
}

function nameOf(raw: string): string {
  const name = raw.trim();
  if (!name || name.length > FOLDER_LIMITS.name || /[\r\n]/.test(name)) {
    throw new FolderRejected(
      400,
      `The name has 1 to ${FOLDER_LIMITS.name} characters on one line.`,
    );
  }
  return name;
}

function parentOf(raw: string): string | null {
  return raw.trim() === "" ? null : raw.trim();
}

/** Creates a folder; its id comes from its name. */
export function createFolder(config: Config, name: string, parent: string): Folder {
  const n = nameOf(name);
  let created: Folder | null = null;
  change(config, (folders) => {
    const taken = new Set(folders.map((f) => f.id));
    const base = slugify(n, FOLDER_LIMITS.id - 4) || "folder";
    let id = base;
    for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
    created = { id, name: n, parent: parentOf(parent), image: null, bundles: [] };
    return [...folders, created];
  });
  return created!;
}

export function renameFolder(config: Config, id: string, name: string): void {
  const n = nameOf(name);
  change(config, (folders) => {
    find(folders, id).name = n;
    return folders;
  });
}

/** Sets the description of a folder, or removes it when the text is empty. */
export function describeFolder(config: Config, id: string, raw: string): string | null {
  const description = raw.trim();
  if (description.length > FOLDER_LIMITS.description || /[\r\n]/.test(description)) {
    throw new FolderRejected(
      400,
      `The description has at most ${FOLDER_LIMITS.description} characters on one line.`,
    );
  }
  change(config, (folders) => {
    const f = find(folders, id);
    if (description) f.description = description;
    else delete f.description;
    return folders;
  });
  return description || null;
}

/** Sets the layout of a folder to one that `known` takes, or removes it when the text is empty. */
export function setFolderLayout(
  config: Config,
  id: string,
  raw: string,
  known: (layout: string) => boolean,
): string | null {
  const layout = raw.trim();
  if (layout && !known(layout)) throw new FolderRejected(400, "There is no such layout.");
  change(config, (folders) => {
    const f = find(folders, id);
    if (layout) f.layout = layout;
    else delete f.layout;
    return folders;
  });
  return layout || null;
}

export function moveFolder(config: Config, id: string, parent: string): void {
  change(config, (folders) => {
    const p = parentOf(parent);
    // A circle would drop the folder from the list instead of naming a fault.
    for (let up = p; up !== null; up = folders.find((f) => f.id === up)?.parent ?? null) {
      if (up === id) throw new FolderRejected(409, "A folder cannot stand in itself or below.");
    }
    find(folders, id).parent = p;
    return folders;
  });
}

/** Sets the bundles of a folder to exactly this choice of the bundles in the library. */
export function setFolderBundles(
  config: Config,
  id: string,
  choice: string[],
  known: ReadonlySet<string>,
): number {
  const foreign = choice.find((s) => !known.has(s));
  if (foreign) throw new FolderRejected(400, `The bundle "${foreign}" is not in the library.`);
  const chosen = [...new Set(choice)];
  change(config, (folders) => {
    const f = find(folders, id);
    // A slug that left the library stays until it is removed by itself.
    f.bundles = [...f.bundles.filter((s) => !known.has(s)), ...chosen];
    return folders;
  });
  return chosen.length;
}

/** Removes one slug from a folder, such as one that left the library. */
export function removeFolderBundle(config: Config, id: string, slug: string): void {
  change(config, (folders) => {
    const f = find(folders, id);
    f.bundles = f.bundles.filter((s) => s !== slug);
    return folders;
  });
}

function imagesDirectory(config: Config): string {
  return path.join(config.data, FOLDER_IMAGES);
}

/** Deletes a cover image only when the application stored it. */
function deleteImage(config: Config, file: string | null): void {
  if (!file) return;
  const dir = imagesDirectory(config);
  if (path.dirname(file) !== dir || !IMAGE_FILE.test(path.basename(file))) return;
  fs.rmSync(/*turbopackIgnore: true*/ file, { force: true });
}

/** Stores a new cover image, JPEG, PNG or WebP by its first bytes, and replaces the old one. */
export function setFolderImage(
  config: Config,
  id: string,
  bytes: Uint8Array,
  now = new Date(),
): void {
  if (bytes.length === 0) throw new FolderRejected(400, "The file is empty.");
  if (bytes.length > FOLDER_IMAGE_BYTES) {
    throw new FolderRejected(413, "The image is larger than 10 MB.");
  }
  const type = imageType(bytes.subarray(0, 12));
  if (!type) throw new FolderRejected(400, "This is no image in JPEG, PNG or WebP.");
  find(storedFolders(config).folders, id);
  const dir = imagesDirectory(config);
  fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
  const file = path.join(dir, `${id}-${now.getTime()}.${EXTENSION[type]}`);
  // Next to it first, then renamed: nobody sees half an image.
  fs.writeFileSync(/*turbopackIgnore: true*/ `${file}.new`, bytes);
  fs.renameSync(/*turbopackIgnore: true*/ `${file}.new`, file);
  let old: string | null = null;
  try {
    change(config, (folders) => {
      const f = find(folders, id);
      old = f.image;
      f.image = file;
      return folders;
    });
  } catch (error) {
    fs.rmSync(/*turbopackIgnore: true*/ file, { force: true });
    throw error;
  }
  if (old !== file) deleteImage(config, old);
}

export function removeFolderImage(config: Config, id: string): void {
  let old: string | null = null;
  change(config, (folders) => {
    const f = find(folders, id);
    old = f.image;
    f.image = null;
    return folders;
  });
  deleteImage(config, old);
}

/** Deletes a folder with its subfolders and their uploaded images; returns their number. */
export function deleteFolder(config: Config, id: string): number {
  let gone: Folder[] = [];
  change(config, (folders) => {
    find(folders, id);
    const out = new Set([id]);
    for (let grew = true; grew;) {
      grew = false;
      for (const f of folders) {
        if (f.parent && out.has(f.parent) && !out.has(f.id)) {
          out.add(f.id);
          grew = true;
        }
      }
    }
    gone = folders.filter((f) => out.has(f.id));
    return folders.filter((f) => !out.has(f.id));
  });
  for (const f of gone) deleteImage(config, f.image);
  return gone.length;
}
