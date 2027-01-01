import { computeStaleness } from "@okfmono/okf/trust";
import type { Finding } from "@okfmono/okf/findings";
import { type PageRow, conceptFields, listFindings, openIndex, staleFindings } from "./read.ts";
import { ownFindings } from "./rule-pages.ts";

/**
 * The findings as an application shows them now: those of the last sync, the
 * pages due for review, and what the rules find that a bundle states itself
 * (`rule-pages.ts`).
 */

/** Every finding of one bundle, the findings across bundles among them. */
export function bundleFindings(slug: string, now: Date): Finding[] {
  return [...listFindings(slug), ...staleFindings(now, slug), ...ownFindings(slug)];
}

/**
 * How many findings a page has now. The same number as the entries of its
 * file in `bundleFindings()`, without reading the other pages.
 */
export function countPageFindings(page: PageRow, now: Date): number {
  const stored = openIndex()
    ?.prepare("SELECT COUNT(*) AS n FROM finding WHERE bundle = ? AND file = ?")
    .get(page.bundle, page.file) as { n: number } | undefined;
  const stale =
    page.kind === "concept" &&
    computeStaleness(conceptFields(page).staleAfter, now).state === "stale";
  return (stored?.n ?? 0) + (stale ? 1 : 0) + ownFindings(page.bundle, page).length;
}
