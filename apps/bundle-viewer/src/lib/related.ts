import { type PageRow, edgesFrom, treeOf } from "@okfmono/okf-index/read";
import { pageNavigation } from "@okfmono/okf-index/view";
import { pageHrefOf } from "@okfmono/okf-index/config";
import type { RelatedPage } from "@okfmono/okf-react/navigation";
import type { Reading } from "./reading";
import { relatedRanking } from "./semantic";

/** How many related pages stand below the text of a page at most. */
export const RELATED_PAGES = 3;

/**
 * The concepts of the same bundle closest in meaning to a concept, for the
 * end of its text. Left out is what the reader has in view there already,
 * the pages its text links to or takes in and the previous and next one.
 * Left out too are maps, which list pages of every subject, deprecated pages, the copies and translations of the same
 * concept, and pages in another language. Empty without a model, while the
 * vectors are computed, and when no page is close enough.
 */
export async function relatedPages({ page, view }: Reading): Promise<RelatedPage[]> {
  if (page.kind !== "concept") return [];
  const slug = view.bundle.slug;
  const tree = treeOf(view.outline);
  const { previous, next } = pageNavigation(view, page.pageId, tree);
  const near = new Set([previous?.href, next?.href]);
  const linked = new Set(edgesFrom(slug, page.pageId).map((e) => e.to));
  const fits = (p: PageRow) =>
    p.kind === "concept" &&
    p.extension !== "map" &&
    p.statusEffective !== "deprecated" &&
    !linked.has(p.pageId) &&
    !near.has(pageHrefOf(slug, p.route)) &&
    !(page.scp?.id && p.scp?.id === page.scp.id) &&
    !(page.scp?.lang && p.scp?.lang && p.scp.lang !== page.scp.lang);
  const ranked = await relatedRanking(
    page,
    (bundle, pageId) => {
      const p = bundle === slug ? view.byId.get(pageId) : undefined;
      return p !== undefined && fits(p);
    },
    RELATED_PAGES,
  );
  const pages = (ranked ?? []).flatMap((r) => view.byId.get(r.pageId) ?? []);
  // Two pages of one title, as in a bundle with two manuals: only the path tells them apart.
  const titles = [page, ...pages].map((p) => p.title);
  const ambiguous = (title: string) => titles.filter((x) => x === title).length > 1;
  return pages.map((p) => ({
    title: p.title,
    href: pageHrefOf(slug, p.route),
    description: p.description,
    path: ambiguous(p.title) ? p.file : null,
  }));
}
