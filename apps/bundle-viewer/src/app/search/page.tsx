import type { Metadata } from "next";
import { readFilter, search } from "@okfmono/okf-index/search";
import {
  Paging,
  ResultCount,
  SearchFacets,
  SearchHits,
} from "@okfmono/okf-react/search-results";
import { NotConfiguredNotice, UnreadableNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { loadBundle } from "../../lib/load";

export const dynamic = "force-dynamic";

/** Hits per page of results. */
const PER_PAGE = 20;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.searchPage.title };
}

/**
 * The search over the one bundle: the field, the facets as fields of the
 * same form, the hits and the paging. The state stands in the address.
 */
export default async function SearchPage({ searchParams }: Props) {
  const { t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const raw = await searchParams;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string") params.set(k, v);
  const q = (params.get("q") ?? "").trim();
  const filter = { ...readFilter(params), bundle: loaded.bundle.slug };
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const result = q ? search(q, filter, PER_PAGE, (page - 1) * PER_PAGE) : null;
  const pages = result ? Math.max(1, Math.ceil(result.total / PER_PAGE)) : 1;
  const href = (n: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(n));
    return `/search?${next}`;
  };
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
          <Paging page={page} pages={pages} href={href} t={t} />
        </>
      )}
    </section>
  );
}
