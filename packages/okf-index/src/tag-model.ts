import type { Markers } from "./search.ts";
import type { Definition } from "./vocabulary.ts";

/**
 * The shape of tags and the steps of the tag cloud. This module imports
 * only types, so that a component can use it without the index; `tags.ts`
 * fills it from the index.
 */

export type TagFilter = {
  /** One bundle by its slug. */
  bundle?: string | null;
  /** A set of slugs, such as those of a folder and its subfolders. */
  bundles?: ReadonlySet<string> | null;
};

/** A tag with the number of its pages, and its definition where one counts for all of them. */
export type TagCount = { tag: string; count: number; definition?: Definition };

/** A page that carries a tag, as the list of a tag shows it. */
export type TaggedPage = {
  bundle: string;
  bundleTitle: string;
  pageId: string;
  title: string;
  description: string | null;
  type: string | null;
  href: string;
  markers: Markers;
};

/** The spelling of a tag: lowercase, trimmed, single spaces. */
export function normalizeTag(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

/** The step of the font in the tag cloud, 1 to 5, logarithmic between the smallest and the largest number. */
export function cloudStep(count: number, smallest: number, largest: number): number {
  if (largest <= smallest) return 3;
  const share =
    (Math.log(count) - Math.log(smallest)) / (Math.log(largest) - Math.log(smallest));
  return 1 + Math.round(share * 4);
}
