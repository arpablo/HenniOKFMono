import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "@okfmono/okf-react/i18n";
import { EmptyNotice, NotConfiguredNotice } from "../components/notices";
import { Panorama } from "../components/panorama";
import { PlayArt } from "../components/play-art";
import { BundleGrid, FolderGrid } from "../components/tiles";
import { getTexts } from "../i18n/server";
import { bundleAddress, LIBRARY_PHOTO } from "../lib/addresses";
import { featuredBundle } from "../lib/featured";
import { loadLibrary, onlyBundle } from "../lib/load";
import { readingLists } from "../lib/reading-list";

export const dynamic = "force-dynamic";

/**
 * The start page: the featured bundle as its head when the admin chose
 * one, else a dark head with the title of the library, then the folders
 * of the top level as tiles and the bundles that stand in no folder;
 * without folders every bundle. The search stands in the bar of the
 * application. A library of one bundle without folders opens it unless a
 * bundle is featured.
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
      {feature ? (
        <Panorama bundle={feature} t={t} last={last} />
      ) : (
        <div className="okf-masthead okf-masthead--library">
          {/* Decoration, unchanged, without an optimizer. */}
          <img src={LIBRARY_PHOTO} alt="" className="okf-masthead__image" />
          <span className="okf-masthead__veil" />
          <PlayArt name="hero" />
          <div className="okf-masthead__body mx-auto max-w-okf-page px-4 py-16 md:px-6 md:py-28">
            <h1>{library.title ?? t.app.title}</h1>
            {n > 0 && (
              <p className="mt-4 text-lg">
                {n === 1 ? t.home.introOne : format(t.home.intro, { n })}
              </p>
            )}
          </div>
        </div>
      )}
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
