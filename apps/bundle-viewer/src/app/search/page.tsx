import type { Metadata } from "next";
import Link from "next/link";
import { format } from "@okfmono/okf-react/i18n";
import { readFilter, search } from "@okfmono/okf-index/search";
import {
  BundleFilter,
  Paging,
  ResultCount,
  SearchFacets,
  SearchHits,
} from "@okfmono/okf-react/search-results";
import { NotConfiguredNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { folderAddress } from "../../lib/addresses";
import { loadLibrary } from "../../lib/load";

export const dynamic = "force-dynamic";

/** Hits per page of results. */
const PER_PAGE = 20;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.searchPage.title };
}

/**
 * The search over every bundle, or over the bundles of a folder and its
 * subfolders (`folder`): the field, the facets as fields of the same form,
 * the choice of a bundle, the hits and the paging. The state stands in the
 * address.
 */
export default async function SearchPage({ searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const raw = await searchParams;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string") params.set(k, v);
  const q = (params.get("q") ?? "").trim();
  const folder = loaded.tree.get(params.get("folder") ?? "");
  const filter = {
    ...readFilter(params),
    bundles: folder ? loaded.tree.deepBundles(folder.id) : null,
  };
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
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-medium">{t.searchPage.title}</h1>
      <p className="mt-2 text-okf-muted">
        {folder ? (
          <>
            {format(t.searchPage.inFolder, { name: folder.name })}{" "}
            <Link
              href={href({ folder: null, bundle: null, page: null })}
              className="text-okf-accent underline"
            >
              {t.searchPage.allFolders}
            </Link>
          </>
        ) : (
          t.searchPage.intro
        )}
      </p>
      {folder && (
        <p className="mt-1 text-sm">
          <Link href={folderAddress(folder.id)} className="text-okf-accent hover:underline">
            {loaded.tree
              .path(folder.id)
              .map((f) => f.name)
              .join(" › ")}
          </Link>
        </p>
      )}
      <form action="/search" method="get" role="search" className="mt-6">
        {folder && <input type="hidden" name="folder" value={folder.id} />}
        {filter.bundle && <input type="hidden" name="bundle" value={filter.bundle} />}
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
          <BundleFilter
            result={result}
            active={filter.bundle ?? null}
            href={(bundle) => href({ bundle, page: null })}
            t={t}
          />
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
