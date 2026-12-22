import { type PageRow, openIndex, pageRow } from "./read.ts";
import type { TagFilter } from "./tag-model.ts";

/**
 * The pages of the index by their last change, for an agent that asks what
 * is new. It takes the filter of the tags, one bundle or a set of bundles;
 * without an index it answers null.
 */

const within = (filter: TagFilter) => (bundle: string) =>
  (!filter.bundle || bundle === filter.bundle) &&
  (!filter.bundles || filter.bundles.has(bundle));

/**
 * The pages under the filter with a last change (`generated.at`, or the
 * `timestamp` in its place), the latest first; with `since` only those
 * changed at or after that instant. Pages without a last change are left out.
 */
export function recentPages(
  filter: TagFilter = {},
  limit = 20,
  since: string | null = null,
): PageRow[] | null {
  const db = openIndex();
  if (!db) return null;
  const rows = db
    .prepare(
      `SELECT * FROM page WHERE last_changed IS NOT NULL
       ORDER BY last_changed DESC, bundle, file`,
    )
    .all() as Array<Record<string, unknown>>;
  const out: PageRow[] = [];
  for (const r of rows) {
    if (out.length >= limit) break;
    const page = pageRow(r)!;
    if (!within(filter)(page.bundle)) continue;
    if (since !== null && Date.parse(page.lastChanged!) < Date.parse(since)) break;
    out.push(page);
  }
  return out;
}
