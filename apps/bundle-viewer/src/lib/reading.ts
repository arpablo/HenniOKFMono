import { bodyEmbeds, embedText, mayEmbed } from "@okfmono/okf/embeds";
import {
  type BundleRow,
  type PageRow,
  type PageSource,
  extensionOn,
  getBundle,
  readPageSource,
} from "@okfmono/okf-index/read";
import { type BundleView, bundleView } from "@okfmono/okf-index/view";

/**
 * What the reading view of one page needs, prepared once per request and
 * shared by the page, its embeds and its hazards: the view of each bundle it
 * reads from, the source of each page, one moment for everything that
 * depends on the time, and the pages it takes in. It is made after the scope
 * of the visitor is set and dies with the request, so nothing of one visitor
 * reaches another. It stays on the server.
 */
export type Reading = {
  bundle: BundleRow;
  page: PageRow;
  /** The moment of the request, for trust, staleness and findings. */
  now: Date;
  /** The view of the bundle of the page. */
  view: BundleView;
  /** The view of a bundle by its slug; null when the visitor sees none by that name. */
  viewOf: (slug: string) => BundleView | null;
  /** The source of a page of any bundle the visitor sees; null when it cannot be read. */
  sourceOf: (page: PageRow) => PageSource | null;
  /** The concepts the page takes in, each once; none while the extension is off. */
  embedded: PageRow[];
};

export function prepareReading(bundle: BundleRow, page: PageRow, now = new Date()): Reading {
  const view = bundleView(bundle);
  const views = new Map<string, BundleView | null>([[bundle.slug, view]]);
  const viewOf = (slug: string) => {
    let found = views.get(slug);
    if (found === undefined) {
      const other = getBundle(slug);
      found = other ? bundleView(other) : null;
      views.set(slug, found);
    }
    return found;
  };
  const sources = new Map<string, PageSource | null>();
  const sourceOf = (p: PageRow) => {
    const key = JSON.stringify([p.bundle, p.pageId]);
    let found = sources.get(key);
    if (found === undefined) {
      const of = viewOf(p.bundle);
      found = of ? readPageSource(of.bundle, p) : null;
      sources.set(key, found);
    }
    return found;
  };
  const embedded = extensionOn("embeds") ? embeddedPages(view, page, sourceOf) : [];
  return { bundle, page, now, view, viewOf, sourceOf, embedded };
}

/** The same reading turned to another page of its bundle, for a page that shows several. */
export function turnTo(reading: Reading, page: PageRow): Reading {
  const embedded = extensionOn("embeds")
    ? embeddedPages(reading.view, page, reading.sourceOf)
    : [];
  return { ...reading, page, embedded };
}

/** The text an embed sets in, or null where the link stays. */
export function embeddedText(
  { view, sourceOf }: Pick<Reading, "view" | "sourceOf">,
  chain: readonly string[],
  file: string,
  fragment: string | null,
): { page: PageRow; text: string } | null {
  const page = view.byFile.get(file);
  if (!page || page.kind !== "concept" || !mayEmbed(chain, file)) return null;
  const source = sourceOf(page);
  const text = source ? embedText(source.body, page.title, fragment) : null;
  return text === null ? null : { page, text };
}

/**
 * The concepts a page takes in, itself not counted, each once, by file:
 * those of its own embeds and of the embeds inside them.
 */
function embeddedPages(
  view: BundleView,
  page: PageRow,
  sourceOf: Reading["sourceOf"],
): PageRow[] {
  const found = new Map<string, PageRow>();
  const isConcept = (file: string) => view.byFile.get(file)?.kind === "concept";
  const walk = (text: string, from: string, chain: readonly string[]) => {
    for (const e of bodyEmbeds(text, from, view.files, isConcept).embeds) {
      const set = embeddedText({ view, sourceOf }, chain, e.file, e.fragment);
      if (!set) continue;
      found.set(e.file, set.page);
      walk(set.text, e.file, [...chain, e.file]);
    }
  };
  const source = sourceOf(page);
  if (source) walk(source.body, page.file, [page.file]);
  return [...found.values()];
}
