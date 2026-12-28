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
  /** The page ids of those it takes in as a whole, not only a section of them. */
  whole: ReadonlySet<string>;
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
  return { bundle, page, now, view, viewOf, sourceOf, ...embeddedPages(view, page, sourceOf) };
}

/** The same reading turned to another page of its bundle, for a page that shows several. */
export function turnTo(reading: Reading, page: PageRow): Reading {
  return { ...reading, page, ...embeddedPages(reading.view, page, reading.sourceOf) };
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
 * those of its own embeds and of the embeds inside them. None while the
 * extension is off.
 */
function embeddedPages(
  view: BundleView,
  page: PageRow,
  sourceOf: Reading["sourceOf"],
): Pick<Reading, "embedded" | "whole"> {
  const found = new Map<string, PageRow>();
  const whole = new Set<string>();
  const isConcept = (file: string) => view.byFile.get(file)?.kind === "concept";
  const walk = (text: string, from: string, chain: readonly string[]) => {
    for (const e of bodyEmbeds(text, from, view.files, isConcept).embeds) {
      const set = embeddedText({ view, sourceOf }, chain, e.file, e.fragment);
      if (!set) continue;
      found.set(e.file, set.page);
      if (e.fragment === null) whole.add(set.page.pageId);
      walk(set.text, e.file, [...chain, e.file]);
    }
  };
  const source = extensionOn("embeds") ? sourceOf(page) : null;
  if (source) walk(source.body, page.file, [page.file]);
  return { embedded: [...found.values()], whole };
}
