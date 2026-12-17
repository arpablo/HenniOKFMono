import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "@okfmono/okf-react/i18n";
import { Magnifier } from "@okfmono/okf-react/search-field";
import { EmptyNotice, NotConfiguredNotice } from "../components/notices";
import { Panorama } from "../components/panorama";
import { BundleGrid, FolderGrid } from "../components/tiles";
import { getTexts } from "../i18n/server";
import { bundleAddress } from "../lib/addresses";
import { featuredBundle } from "../lib/featured";
import { loadLibrary, onlyBundle } from "../lib/load";
import { readingLists } from "../lib/reading-list";

export const dynamic = "force-dynamic";

/**
 * The start page: a dark head with the title of the library and a search
 * over every bundle, beside them the featured bundle as a compact card
 * when the admin chose one, then the folders of the top level as tiles and the bundles that stand in no
 * folder; without folders every bundle. A library of one bundle without
 * folders opens it unless a bundle is featured.
 */
export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const only = onlyBundle(loaded);
  const feature = featuredBundle(loaded.library);
  if (only && !feature) redirect(bundleAddress(only));
  const { library, tree } = loaded;
  const roots = tree.roots();
  const all = roots.length > 0 && (await searchParams).view === "all";
  const sample =
    library.bundles.find((b) => b.scpLang === locale)?.title ?? library.bundles[0]?.title;
  const loose = new Set(tree.loose(library.bundles.map((b) => b.slug)));
  const bundles = library.bundles
    .filter((b) => all || loose.has(b.slug))
    .sort((a, b) => a.title.localeCompare(b.title, locale));
  const n = library.bundles.length;
  const lists = feature ? await readingLists(loaded) : null;
  const last = lists?.enabled ? lists.recent.find((row) => row.href) : null;
  // The two views of the catalog stand beside its first heading.
  const views = roots.length > 0 && (
    <nav aria-label={t.home.all} className="okf-views">
      {[
        { active: false, label: t.home.folders },
        { active: true, label: t.home.all },
      ].map(({ active, label }) => (
        <Link
          key={label}
          href={active ? "/?view=all" : "/"}
          aria-current={active === all ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
  return (
    <>
      <div className="okf-masthead">
        <div
          className={`mx-auto grid max-w-okf-page items-center gap-x-16 gap-y-10 px-4 py-14 md:px-6 md:py-20 ${
            feature ? "lg:grid-cols-[minmax(0,1fr)_26rem]" : ""
          }`}
        >
          <div className="min-w-0">
            <h1>{library.title ?? t.app.title}</h1>
            {n > 0 && (
              <p className="mt-4 text-lg">
                {n === 1 ? t.home.introOne : format(t.home.intro, { n })}
              </p>
            )}
            {n > 0 && (
              <form action="/search" method="get" role="search" className="mt-8 max-w-2xl">
                <label htmlFor="home-q" className="sr-only">
                  {t.searchPage.field}
                </label>
                <div className="okf-seek">
                  <Magnifier />
                  <input
                    id="home-q"
                    type="search"
                    name="q"
                    placeholder={t.searchPage.placeholder}
                  />
                  <button type="submit">{t.searchPage.submit}</button>
                </div>
              </form>
            )}
            {sample && !feature && (
              <p className="mt-3 text-sm">
                {t.home.sample} ·{" "}
                <Link href={{ pathname: "/search", query: { q: sample } }}>{sample}</Link>
              </p>
            )}
          </div>
          {feature && <Panorama bundle={feature} t={t} last={last} />}
        </div>
      </div>
      <section className="mx-auto max-w-okf-page px-4 pb-10 md:px-6">
        {n === 0 && <EmptyNotice t={t} />}
        {roots.length > 0 && !all && (
          <>
            <div className="okf-part">
              <h2>{t.home.folders}</h2>
              {views}
            </div>
            <FolderGrid
              folders={roots}
              tree={tree}
              images={library.images}
              bundles={library.bundles}
              label={t.home.folders}
              t={t}
            />
          </>
        )}
        {bundles.length > 0 && (
          <>
            <div className="okf-part">
              <h2>{all ? t.home.all : t.home.bundles}</h2>
              {all && views}
            </div>
            <BundleGrid bundles={bundles} label={t.home.bundles} t={t} />
          </>
        )}
      </section>
    </>
  );
}
