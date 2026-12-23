import { pageHrefOf } from "@okfmono/okf-index/config";
import {
  type PageRow,
  conceptFields,
  listBundles,
  listPages,
  openIndex,
} from "@okfmono/okf-index/read";
import { computeLifecycle, computeStaleness } from "@okfmono/okf/trust";

/** A page that needs attention, and why. */
export type AttentionPage = {
  title: string;
  /** The title of its bundle. */
  bundle: string;
  /** The folder of its bundle and its file in there. */
  file: string;
  href: string;
  reasons: string[];
};

/** How long before its `stale_after` a page counts as due: 30 days. */
const DUE_MS = 30 * 24 * 60 * 60 * 1000;

/** Why a page needs attention at a moment; empty when it needs none. */
export function reasonsOf(page: PageRow, now: Date): string[] {
  if (page.kind !== "concept") return [];
  const { status, staleAfter } = conceptFields(page);
  const staleness = computeStaleness(staleAfter, now);
  const { effective } = computeLifecycle(status);
  const reasons: string[] = [];
  if (staleness.state === "stale") reasons.push(`stale since ${staleness.since.slice(0, 10)}`);
  if (staleness.state === "fresh" && Date.parse(staleness.until) - now.getTime() <= DUE_MS) {
    reasons.push(`due on ${staleness.until.slice(0, 10)}`);
  }
  if (effective === "draft" || effective === "deprecated") reasons.push(effective);
  return reasons;
}

/**
 * The pages of all bundles that need attention at a moment, by bundle and
 * file. Null without an index, so that nobody takes a missing sync for a
 * list without entries.
 */
export function attentionPages(now: Date): AttentionPage[] | null {
  if (!openIndex()) return null;
  return listBundles().flatMap((bundle) =>
    listPages(bundle.slug, "concept").flatMap((page) => {
      const reasons = reasonsOf(page, now);
      if (reasons.length === 0) return [];
      return {
        title: page.title,
        bundle: bundle.title,
        file: `${bundle.slug}/${page.file}`,
        href: pageHrefOf(bundle.slug, page.route),
        reasons,
      };
    }),
  );
}

/** The number of pages as a sentence, the same in the command and on the website. */
export function countSentence(pages: number): string {
  if (pages === 0) return "No page needs attention.";
  return pages === 1 ? "1 page needs attention." : `${pages} pages need attention.`;
}

/** The list as the command prints it. */
export function attentionText(pages: AttentionPage[]): string {
  const entries = pages.map(
    (page) => `\n${page.title}  (${page.bundle})\n  ${page.reasons.join(", ")}\n  ${page.file}`,
  );
  return [countSentence(pages.length), ...entries].join("\n");
}
