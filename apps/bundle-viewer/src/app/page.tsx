import { redirect } from "next/navigation";
import { format } from "@okfmono/okf-react/i18n";
import { EmptyNotice, NotConfiguredNotice } from "../components/notices";
import { Magnifier } from "@okfmono/okf-react/search-field";
import { BundleCards, FolderCards } from "../components/tiles";
import { getTexts } from "../i18n/server";
import { bundleAddress } from "../lib/addresses";
import { loadLibrary, onlyBundle } from "../lib/load";

export const dynamic = "force-dynamic";

/**
 * The start page, with two ways in: a search field over every bundle, then
 * the folders of the top level as compact cards and the bundles that stand
 * in no folder; without folders every bundle. A library of one bundle
 * without folders opens that bundle at once.
 */
export default async function StartPage() {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const only = onlyBundle(loaded);
  if (only) redirect(bundleAddress(only));
  const { library, tree } = loaded;
  const roots = tree.roots();
  const loose = new Set(tree.loose(library.bundles.map((b) => b.slug)));
  const bundles = library.bundles
    .filter((b) => loose.has(b.slug))
    .sort((a, b) => a.title.localeCompare(b.title, locale));
  const n = library.bundles.length;
  const titles = new Map(library.bundles.map((b) => [b.slug, b.title]));
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-medium">{library.title ?? t.app.title}</h1>
      {n > 0 && (
        <p className="mt-2 text-okf-muted">
          {n === 1 ? t.home.introOne : format(t.home.intro, { n })}
        </p>
      )}
      {n === 0 && <EmptyNotice t={t} />}
      {n > 0 && (
        <form action="/search" method="get" role="search" className="mt-6 max-w-2xl">
          <label htmlFor="home-q" className="sr-only">
            {t.searchPage.field}
          </label>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-okf-muted">
                <Magnifier />
              </span>
              <input
                id="home-q"
                type="search"
                name="q"
                placeholder={t.searchPage.placeholder}
                className="w-full rounded-okf border border-okf-faint bg-okf-canvas py-3 pr-3 pl-11 text-lg text-okf-ink"
              />
            </div>
            <button
              type="submit"
              className="rounded-okf bg-okf-accent px-5 py-3 font-medium text-okf-canvas hover:bg-okf-accent-hover"
            >
              {t.searchPage.submit}
            </button>
          </div>
        </form>
      )}
      {roots.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-xl font-medium">{t.home.folders}</h2>
          <FolderCards
            folders={roots}
            tree={tree}
            images={library.images}
            titles={titles}
            label={t.home.folders}
            t={t}
          />
        </>
      )}
      {bundles.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-xl font-medium">{t.home.bundles}</h2>
          <BundleCards bundles={bundles} label={t.home.bundles} t={t} />
        </>
      )}
    </section>
  );
}
