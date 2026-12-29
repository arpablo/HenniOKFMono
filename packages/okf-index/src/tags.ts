import { pageHrefOf } from "./config.ts";
import { type PageRow, openIndex, pageRow } from "./read.ts";
import { markersOf } from "./search.ts";
import { vocabulary } from "./vocabulary.ts";
import { type TagCount, type TagFilter, type TaggedPage, normalizeTag } from "./tag-model.ts";

export * from "./tag-model.ts";

/**
 * The tags of the pages in the index: the tag cloud and the pages of one
 * tag. A tag is what a page names in `tags` of its front matter, written
 * in lowercase with single spaces, so that "Setup" and "setup " are one
 * tag. A tag the vocabulary (`vocabulary.ts`) takes for an alias counts as the
 * tag it stands for. A page counts once per tag. Both take a filter of one bundle or a
 * set of bundles, as the search does; without an index they answer null.
 */

type Row = Record<string, unknown> & {
  bundle: string;
  tags: string;
  bundle_title: string;
  uses_trust: number;
};

/** The tags of a cell as `normalizeTag()` writes them, each once; a malformed cell has none. */
function tagsOf(cell: string): Set<string> {
  let list: unknown = [];
  try {
    list = JSON.parse(cell);
  } catch {
    // A malformed cell counts as no tags.
  }
  return new Set(
    (Array.isArray(list) ? list : [])
      .filter((t): t is string => typeof t === "string")
      .map(normalizeTag)
      .filter(Boolean),
  );
}

const inFilter = (bundle: string, filter: TagFilter) =>
  (!filter.bundle || bundle === filter.bundle) &&
  (!filter.bundles || filter.bundles.has(bundle));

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
    .filter((r) => inFilter(r.bundle, filter))
    .map((row) => ({ row, tags: tagsOf(row.tags) }));
}

/**
 * Every tag under the filter with the number of its pages, alphabetically.
 * Pages of a bundle with the same tags are counted by SQLite, since MCP asks
 * for the tags at every request.
 */
export function tagCloud(filter: TagFilter = {}, locale = "en"): TagCount[] | null {
  const db = openIndex();
  if (!db) return null;
  const rows = db
    .prepare(
      `SELECT bundle, tags, count(*) AS pages FROM page
       WHERE tags <> '[]' GROUP BY bundle, tags`,
    )
    .all() as { bundle: string; tags: string; pages: number }[];
  const terms = vocabulary();
  const count = new Map<string, number>();
  for (const r of rows) {
    if (!inFilter(r.bundle, filter)) continue;
    const names = [...tagsOf(r.tags)].map((t) => terms.nameOf("tag", t, r.bundle));
    for (const t of new Set(names)) count.set(t, (count.get(t) ?? 0) + r.pages);
  }
  return [...count]
    .map(([tag, n]): TagCount => {
      const definition = terms.single("tag", tag, filter);
      return { tag, count: n, ...(definition ? { definition } : {}) };
    })
    .sort((a, b) => a.tag.localeCompare(b.tag, locale));
}

/**
 * The pages with a tag under the filter, by title, then by bundle. `now`
 * decides staleness for the markers. An alias finds the pages
 * of the tag it stands for. An unknown tag gives an empty list.
 */
export function pagesWithTag(
  tag: string,
  filter: TagFilter = {},
  locale = "en",
  now: Date = new Date(),
): TaggedPage[] | null {
  const pages = tagged(filter);
  if (!pages) return null;
  const terms = vocabulary();
  const wanted = terms.asked("tag", tag, filter);
  return pages
    .filter(({ row, tags }) =>
      [...tags].some((t) => terms.nameOf("tag", t, row.bundle) === wanted),
    )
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
