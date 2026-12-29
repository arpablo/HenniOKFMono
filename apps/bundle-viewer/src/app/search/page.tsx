import { shortTitle } from "../../lib/short-title";
import type { Metadata } from "next";
import { type SearchResult, countHits, readFilter, search } from "@okfmono/okf-index/search";
import {
  ActiveFilters,
  FILTER_FIELDS,
  Paging,
  ResultCount,
  SearchFacets,
  SearchHits,
  WiderSearch,
  activeFilters,
  scopeWords,
} from "@okfmono/okf-react/search-results";
import { NotConfiguredNotice } from "../../components/notices";
import type { Texts } from "../../i18n/en";
import { getTexts } from "../../i18n/server";
import { format } from "@okfmono/okf-react/i18n";
import { vocabulary } from "@okfmono/okf-index/vocabulary";
import { ScopePicker } from "@okfmono/okf-react/search-scope";
import { LayoutImage } from "../../components/layout-image";
import { loadLibrary } from "../../lib/load";
import { closePages } from "../../lib/semantic";
import { readScope, scopeOptions } from "../../lib/search-scope";

export const dynamic = "force-dynamic";

/** Hits per page of results. */
const PER_PAGE = 20;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.searchPage.title };
}

/**
 * The search over every bundle, or over the folders (each with its
 * subfolders) and bundles chosen as `folder` and `bundle`, any number of
 * each: the field, the choice of folders and bundles as chips, the count
 * with where the search looked, the filters set as chips, the facets as
 * fields of the same form behind "Filter", the hits and the paging. A word
 * searched in place of a misspelled one is named above the hits. When no
 * page holds a word it offers the same words in every bundle and without the filters,
 * where they find something. The state stands in the address.
 */
export default async function SearchPage({ searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const raw = await searchParams;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) {
    for (const one of Array.isArray(v) ? v : v === undefined ? [] : [v]) params.append(k, one);
  }
  const q = (params.get("q") ?? "").trim();
  const scope = readScope(
    params,
    loaded.tree,
    new Set(loaded.library.bundles.map((b) => b.slug)),
  );
  const wanted = readFilter(params);
  const filter = {
    ...wanted,
    // An alias of the vocabulary shows as the type it stands for.
    type: wanted.type && vocabulary().asked("type", wanted.type, { bundles: scope.slugs }),
    bundle: null,
    bundles: scope.slugs,
  };
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  // A reader may type a question or a word the pages do not use: pages with some of the
  // words and pages close in meaning follow when few hold every word.
  const result = q
    ? search(q, filter, PER_PAGE, (page - 1) * PER_PAGE, new Date(), {
        anyWord: true,
        correct: true,
        close: await closePages(q, filter),
      })
    : null;
  const pages = result ? Math.max(1, Math.ceil(result.total / PER_PAGE)) : 1;
  const href = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    return `/search?${next}`;
  };
  // Removing something starts again on the first page.
  const without = (names: readonly string[]) =>
    href(Object.fromEntries([...names, "page"].map((n) => [n, null])));
  const shortTitles = new Map(
    loaded.library.bundles.map((b) => [b.slug, shortTitle(b.frontMatter)]),
  );
  const options = scopeOptions(loaded.library);
  const folderName = new Map(options.folders.map((f) => [f.id, f.name]));
  const bundleTitle = new Map(options.bundles.map((b) => [b.slug, b.title]));
  const where = scopeWords(
    [
      ...scope.folders.map((f) => folderName.get(f) ?? f),
      ...scope.bundles.map((b) => bundleTitle.get(b) ?? b),
    ],
    locale,
    t,
  );
  const filtered = activeFilters(filter, t).length > 0;
  // No page holds a word: the same words more widely, each counted.
  const wider =
    result && result.byWords === 0
      ? [
          ...(scope.slugs
            ? [
                {
                  kind: "scope" as const,
                  href: without(["folder", "bundle"]),
                  total: countHits(q, { ...filter, bundles: null }) ?? 0,
                },
              ]
            : []),
          ...(filtered
            ? [
                {
                  kind: "filters" as const,
                  href: without(FILTER_FIELDS),
                  total: countHits(q, { bundle: null, bundles: scope.slugs }) ?? 0,
                },
              ]
            : []),
        ]
      : [];
  const counts = result
    ? Object.fromEntries(result.bundles.map((b) => [b.value, b.count]))
    : undefined;
  const note = result && noteOf(result, t);
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-medium">{t.searchPage.title}</h1>
      {!q && <p className="mt-2 text-okf-muted">{t.searchPage.intro}</p>}
      <form action="/search" method="get" role="search" className={q ? "mt-4" : "mt-6"}>
        <div className="flex gap-2">
          <label htmlFor="q" className="sr-only">
            {t.searchPage.field}
          </label>
          <input
            id="q"
            type="search"
            name="q"
            defaultValue={q}
            className="min-w-0 flex-1 rounded-okf border border-okf-faint bg-okf-canvas px-3 py-2 text-okf-ink"
          />
          <button
            type="submit"
            className="rounded-okf bg-okf-accent px-4 py-2 font-medium text-okf-canvas hover:bg-okf-accent-hover"
          >
            {t.searchPage.submit}
          </button>
        </div>
        <div className="mt-4">
          <ScopePicker
            // A new address starts from its own choice.
            key={`${scope.folders.join(",")}/${scope.bundles.join(",")}`}
            options={options}
            value={{ folders: scope.folders, bundles: scope.bundles }}
            counts={counts}
            inputs
            locale={locale}
            t={t}
          />
        </div>
        <div className="okf-search-filters">
          <SearchFacets
            applyAction="/search#search-results"
            // A new address starts from its own filters, not from the fields as they were.
            key={FILTER_FIELDS.map((f) => String(filter[f] ?? "")).join("/")}
            result={result}
            filter={filter}
            t={t}
          />
          <ActiveFilters filter={filter} href={without} t={t} />
        </div>
        {result && (
          <ResultCount
            q={q}
            total={result.total}
            from={result.total === 0 ? 0 : (page - 1) * PER_PAGE + 1}
            to={Math.min(result.total, page * PER_PAGE)}
            where={where}
            filtered={filtered}
            t={t}
          />
        )}
      </form>
      {result && (
        <>
          <WiderSearch ways={wider} t={t} />
          {note && <p className="mt-4 text-sm text-okf-muted">{note}</p>}
          {result.total === 0 && (
            <div className="okf-play-empty mt-8">
              <LayoutImage place="search-none" loading="lazy" />
            </div>
          )}
          <SearchHits shortTitles={shortTitles} hits={result.hits} t={t} />
          <Paging page={page} pages={pages} href={(n) => href({ page: String(n) })} t={t} />
        </>
      )}
    </section>
  );
}

/** What a reader must know of the hits: words that were changed, and pages without every word. */
function noteOf(result: SearchResult, t: Texts): string {
  const T = t.searchPage;
  return [
    ...result.corrected.map((c) => format(T.corrected, c)),
    ...(result.mode === "any-word" ? [T.anyWord] : []),
    ...(result.mode === "hybrid" ? [result.byWords === 0 ? T.closeOnly : T.close] : []),
  ].join(" ");
}
