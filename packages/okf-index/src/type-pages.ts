import { pageHrefOf } from "./config.ts";
import { type PageRow, openIndex, pageRow } from "./read.ts";
import { markersOf } from "./search.ts";
import type { TagFilter, TaggedPage } from "./tag-model.ts";

/**
 * The concepts of one type: every page of kind concept whose `type` is
 * exactly that, in every bundle, in one bundle or in a set of bundles (the
 * filter of the tags), by title and then by bundle. `now` decides staleness
 * for the markers. Without an index the answer is null; an unknown type
 * gives an empty list.
 */
export function conceptsOfType(
  type: string,
  filter: TagFilter = {},
  locale = "en",
  now: Date = new Date(),
): TaggedPage[] | null {
  const db = openIndex();
  if (!db) return null;
  const rows = db
    .prepare(
      `SELECT p.*, b.title AS bundle_title, b.uses_trust AS uses_trust
       FROM page p JOIN bundle b ON b.slug = p.bundle
       WHERE p.kind = 'concept' AND p.type = ?`,
    )
    .all(type) as Array<
    Record<string, unknown> & { bundle: string; bundle_title: string; uses_trust: number }
  >;
  return rows
    .filter((r) => (filter.bundle ? r.bundle === filter.bundle : true))
    .filter((r) => (filter.bundles ? filter.bundles.has(r.bundle) : true))
    .map((row) => {
      const page = pageRow(row) as PageRow;
      return {
        bundle: page.bundle,
        bundleTitle: row.bundle_title,
        pageId: page.pageId,
        title: page.title,
        description: page.description,
        type: page.type,
        href: pageHrefOf(page.bundle, page.route),
        markers: markersOf(page, row.uses_trust === 1, now),
      };
    })
    .sort(
      (a, b) =>
        a.title.localeCompare(b.title, locale) ||
        a.bundleTitle.localeCompare(b.bundleTitle, locale),
    );
}

/** A type and the number of its concepts. */
export type TypeCount = { type: string; count: number };

/**
 * The types of the concepts under the filter of the tags, each with the
 * number of its concepts, by name. A concept without a type is not
 * counted. Without an index the answer is null.
 */
export function typeCounts(filter: TagFilter = {}, locale = "en"): TypeCount[] | null {
  const db = openIndex();
  if (!db) return null;
  const rows = db
    .prepare(
      `SELECT bundle, type FROM page
       WHERE kind = 'concept' AND type IS NOT NULL AND trim(type) <> ''`,
    )
    .all() as Array<{ bundle: string; type: string }>;
  const count = new Map<string, number>();
  for (const r of rows) {
    if (filter.bundle && r.bundle !== filter.bundle) continue;
    if (filter.bundles && !filter.bundles.has(r.bundle)) continue;
    count.set(r.type, (count.get(r.type) ?? 0) + 1);
  }
  return [...count]
    .map(([type, n]) => ({ type, count: n }))
    .sort((a, b) => a.type.localeCompare(b.type, locale) || a.type.localeCompare(b.type));
}
