/**
 * The outline of a map as the reader shows it, for the server and the browser
 * alike; `src/lib/map-reader.ts` makes it from the index.
 */

/** An entry of the outline: a concept to open, or a group. */
export type ReaderEntry = {
  /** The ID of the heading; for the first entry of a page it is made of its route. */
  id: string;
  title: string;
  level: number;
  /** The page whose text opens here, or null for a group. */
  pageId: string | null;
  /** The page the map names here, also an index page, whose entry is a group; else null. */
  leadsTo: string | null;
  children: ReaderEntry[];
};

/** What stands between the ID of an entry and an ID inside its text. */
export const INSIDE = "--";

/** Every entry of the outline, from the top to the bottom. */
export function flatEntries(entries: readonly ReaderEntry[]): ReaderEntry[] {
  return entries.flatMap((e) => [e, ...flatEntries(e.children)]);
}
