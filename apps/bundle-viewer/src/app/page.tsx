import { featuredBundle } from "../lib/featured";
import { Panorama } from "../components/panorama";
import { readingLists } from "../lib/reading-list";
import { currentPersonalStyle } from "@okfmono/okf-next/personal-style";
import { appliedStyle, customStyles } from "@okfmono/okf-styles/store";
import { LibraryHome } from "../components/library-home";
import { TideHome } from "../components/tide-home";
import Link from "next/link";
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
 * without folders opens it unless the layout or a feature calls for an overview.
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
  // The own choice of a visitor counts, as on every other page.
  const { base } = appliedStyle(customStyles(), await currentPersonalStyle());
  const tide = base === "tide";
  const collection = base === "prism" || base === "carbon" || base === "salvia";
  const feature = featuredBundle(loaded.library);
  if (only && !collection && !tide && !feature) redirect(bundleAddress(only));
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
  const titles = new Map(library.bundles.map((b) => [b.slug, b.title]));
  const catalog = (
    <>
      {roots.length > 0 && (
        <nav aria-label={t.home.all} className="mt-6 mb-4 flex flex-wrap gap-2">
          {[
            { active: false, label: t.home.folders },
            { active: true, label: t.home.all },
          ].map(({ active, label }) => (
            <Link
              key={label}
              href={active ? "/?view=all" : "/"}
              aria-current={active === all ? "page" : undefined}
              className="rounded-okf border border-okf-line px-4 py-3 aria-[current=page]:bg-okf-accent aria-[current=page]:text-okf-canvas"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      {roots.length > 0 && !all && (
        <>
          <h2 className="sr-only">{t.home.folders}</h2>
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
          <h2 className={all ? "sr-only" : "mt-10 mb-4 text-xl font-medium"}>
            {all ? t.home.all : t.home.bundles}
          </h2>
          <BundleCards bundles={bundles} label={t.home.bundles} t={t} />
        </>
      )}
    </>
  );
  const lists = tide || feature ? await readingLists(loaded) : null;
  const last = lists?.enabled ? lists.recent.find((row) => row.href) : null;
  const hero = feature ? <Panorama bundle={feature} t={t} last={last} /> : null;
  if (collection && n > 0)
    return (
      <LibraryHome layout={base} library={library} t={t} hero={hero}>
        {catalog}
      </LibraryHome>
    );
  if (tide && n > 0)
    return (
      <TideHome lists={lists} hero={hero} t={t} locale={locale} loaded={loaded}>
        {catalog}
      </TideHome>
    );
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-medium">{library.title ?? t.app.title}</h1>
      {n > 0 && (
        <p className="mt-2 text-okf-muted">
          {n === 1 ? t.home.introOne : format(t.home.intro, { n })}
        </p>
      )}
      {hero && <div className="mt-6">{hero}</div>}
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
      {sample && (
        <p className="mt-2 text-sm text-okf-muted">
          {t.home.sample} ·{" "}
          <Link
            className="text-okf-accent underline"
            href={{ pathname: "/search", query: { q: sample } }}
          >
            {sample}
          </Link>
        </p>
      )}
      {catalog}
    </section>
  );
}
