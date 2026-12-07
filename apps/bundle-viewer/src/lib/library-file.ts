import { type Source, parseSourceList } from "@okfmono/okf-sources/source";
import { type Folder, checkFolders } from "./folders";

/**
 * The library file: a JSON object with an optional `title`, the list
 * `sources` as `@okfmono/okf-sources` reads it, and the optional list
 * `folders`. What is faulty is left out and named in `errors`; the rest is
 * read.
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
 *     { "id": "machines", "name": "Machines", "image": "covers/machines.webp" },
 *     { "id": "lamps", "name": "Lamps", "parent": "machines", "bundles": ["lamp"] }
 *   ]
 * }
 * ```
 */

export type LibraryFile = {
  title: string | null;
  sources: Source[];
  folders: Folder[];
  errors: string[];
};

const FIELDS = ["title", "sources", "folders"];

export function parseLibraryFile(json: string): LibraryFile {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { title: null, sources: [], folders: [], errors: ["The library file is not JSON."] };
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      title: null,
      sources: [],
      folders: [],
      errors: ["The library file is a JSON object."],
    };
  }
  const raw = data as Record<string, unknown>;
  const errors = Object.keys(raw)
    .filter((k) => !FIELDS.includes(k))
    .map((k) => `The library file has the unknown field ${k}.`);
  let title: string | null = null;
  if (typeof raw.title === "string" && raw.title.trim()) title = raw.title.trim().slice(0, 120);
  else if (raw.title !== undefined) errors.push('"title" is a text.');
  const list = parseSourceList(JSON.stringify({ sources: raw.sources ?? null }));
  const folders = checkFolders(raw.folders);
  return {
    title,
    sources: list.sources,
    folders: folders.folders,
    errors: [...errors, ...list.errors, ...folders.errors],
  };
}
