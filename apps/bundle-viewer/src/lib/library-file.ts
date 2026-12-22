import { type Source, parseSourceList } from "@okfmono/okf-sources/source";
import { type Folder, checkFolders, outlineFolders } from "./folders";

/**
 * The library file: a JSON object with an optional `title`, the list
 * `sources` as `@okfmono/okf-sources` reads it, and the optional list
 * `folders`. What is faulty is left out and named in `errors`; the rest is
 * read. A file that is not a JSON object, or whose `sources` is not a list,
 * cannot be read at all: `unusable` names why, so that the library keeps
 * its last state instead of taking an empty list. `"sources": []` is a
 * library without sources.
 *
 * ```json
 * {
 *   "title": "Our knowledge",
 *   "sources": [
 *     { "id": "handbooks", "kind": "directory", "directory": "bundles", "layout": "collection" },
 *     { "id": "lamp", "kind": "zip", "file": "lamp.zip" },
 *     { "id": "docs", "kind": "git", "url": "https://<host>/<owner>/<repo>.git",
 *       "layout": "bundle", "tokenVariable": "OKF_SOURCE_DOCS" }
 *   ],
 *   "folders": [
 *     { "id": "machines", "name": "Machines", "description": "Everything with a plug.",
 *       "image": "covers/machines.webp" },
 *     { "id": "lamps", "name": "Lamps", "parent": "machines", "bundles": ["lamp"] }
 *   ]
 * }
 * ```
 *
 * The folders may also be written as an outline, a folder with its
 * subfolders in `folders` and without `id` (`outlineFolders`):
 *
 * ```json
 * "folders": [
 *   { "name": "Machines", "folders": [{ "name": "Lamps", "bundles": ["lamp"] }] }
 * ]
 * ```
 */

export type LibraryFile = {
  title: string | null;
  sources: Source[];
  folders: Folder[];
  errors: string[];
  /** Why the file as a whole cannot be taken, else null. */
  unusable: string | null;
};

const FIELDS = ["title", "sources", "folders"];

const unusable = (reason: string): LibraryFile => ({
  title: null,
  sources: [],
  folders: [],
  errors: [reason],
  unusable: reason,
});

export function parseLibraryFile(json: string): LibraryFile {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return unusable("The library file is not JSON.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return unusable("The library file is a JSON object.");
  }
  const raw = data as Record<string, unknown>;
  if (!Array.isArray(raw.sources))
    return unusable('The library file needs the list "sources".');
  const errors = Object.keys(raw)
    .filter((k) => !FIELDS.includes(k))
    .map((k) => `The library file has the unknown field ${k}.`);
  let title: string | null = null;
  if (typeof raw.title === "string" && raw.title.trim()) title = raw.title.trim().slice(0, 120);
  else if (raw.title !== undefined) errors.push('"title" is a text.');
  const list = parseSourceList(JSON.stringify({ sources: raw.sources }));
  const folders = checkFolders(outlineFolders(raw.folders));
  return {
    title,
    sources: list.sources,
    folders: folders.folders,
    errors: [...errors, ...list.errors, ...folders.errors],
    unusable: null,
  };
}
