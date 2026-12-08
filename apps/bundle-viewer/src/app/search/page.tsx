import type { Metadata } from "next";
import { readFilter, search } from "@okfmono/okf-index/search";
import {
  Paging,
  ResultCount,
  SearchFacets,
  SearchHits,
} from "@okfmono/okf-react/search-results";
import { NotConfiguredNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { ScopePicker } from "@okfmono/okf-react/search-scope";
import { loadLibrary } from "../../lib/load";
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
 * each: the field, the choice of folders and bundles as chips, the facets
 * as fields of the same form, the hits and the paging. The state stands in
 * the address.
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
  const filter = { ...readFilter(params), bundle: null, bundles: scope.slugs };
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const result = q ? search(q, filter, PER_PAGE, (page - 1) * PER_PAGE) : null;
  const pages = result ? Math.max(1, Math.ceil(result.total / PER_PAGE)) : 1;
  const href = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    return `/search?${next}`;
  };
  const counts = result
    ? Object.fromEntries(result.bundles.map((b) => [b.value, b.count]))
    : undefined;
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-medium">{t.searchPage.title}</h1>
      <p className="mt-2 text-okf-muted">{t.searchPage.intro}</p>
      <form action="/search" method="get" role="search" className="mt-6">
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
            options={scopeOptions(loaded.library)}
            value={{ folders: scope.folders, bundles: scope.bundles }}
            counts={counts}
            inputs
            locale={locale}
            t={t}
          />
        </div>
        <SearchFacets result={result} filter={filter} t={t} />
      </form>
      {result && (
        <>
          <ResultCount
            q={q}
            total={result.total}
            from={result.total === 0 ? 0 : (page - 1) * PER_PAGE + 1}
            to={Math.min(result.total, page * PER_PAGE)}
            t={t}
          />
          <SearchHits hits={result.hits} t={t} />
          <Paging page={page} pages={pages} href={(n) => href({ page: String(n) })} t={t} />
        </>
      )}
    </section>
  );
}
