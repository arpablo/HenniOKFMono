import { pageHrefOf } from "./config";
import { type PageRow, openIndex, pageRow } from "./read";
import { markersOf } from "./search";
import { type TagCount, type TagFilter, type TaggedPage, normalizeTag } from "./tag-model";

export * from "./tag-model";

/**
 * The tags of the pages in the index: the tag cloud and the pages of one
 * tag. A tag is what a page names in `tags` of its front matter, written
 * in lowercase with single spaces, so that "Setup" and "setup " are one
 * tag. A page counts once per tag. Both take a filter of one bundle or a
 * set of bundles, as the search does; without an index they answer null.
 */

type Row = Record<string, unknown> & {
  bundle: string;
  tags: string;
  bundle_title: string;
  uses_trust: number;
};

/** Every page with at least one tag, under the filter, with its tags in their spelling. */
function tagged(filter: TagFilter): Array<{ row: Row; tags: Set<string> }> | null {
  const db = openIndex();
  if (!db) return null;
  const rows = db
    .prepare(
      `SELECT p.*, b.title AS bundle_title, b.uses_trust AS uses_trust
       FROM page p JOIN bundle b ON b.slug = p.bundle
       WHERE p.tags <> '[]'`,
    )
    .all() as Row[];
  return rows
    .filter((r) => (filter.bundle ? r.bundle === filter.bundle : true))
    .filter((r) => (filter.bundles ? filter.bundles.has(r.bundle) : true))
    .map((row) => {
      let list: unknown = [];
      try {
        list = JSON.parse(row.tags);
      } catch {
        // A malformed cell counts as no tags.
      }
      const tags = new Set(
        (Array.isArray(list) ? list : [])
          .filter((t): t is string => typeof t === "string")
          .map(normalizeTag)
          .filter(Boolean),
      );
      return { row, tags };
    });
}

/** Every tag under the filter with the number of its pages, alphabetically. */
export function tagCloud(filter: TagFilter = {}, locale = "en"): TagCount[] | null {
  const pages = tagged(filter);
  if (!pages) return null;
  const count = new Map<string, number>();
  for (const { tags } of pages) for (const t of tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count]
    .map(([tag, n]) => ({ tag, count: n }))
    .sort((a, b) => a.tag.localeCompare(b.tag, locale));
}

/**
 * The pages with a tag under the filter, by title, then by bundle. `now`
 * decides staleness for the markers. An unknown tag gives an empty list.
 */
export function pagesWithTag(
  tag: string,
  filter: TagFilter = {},
  locale = "en",
  now: Date = new Date(),
): TaggedPage[] | null {
  const pages = tagged(filter);
  if (!pages) return null;
  const wanted = normalizeTag(tag);
  return pages
    .filter((p) => p.tags.has(wanted))
    .map(({ row }) => {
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
