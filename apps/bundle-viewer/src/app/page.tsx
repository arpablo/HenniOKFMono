import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "@okfmono/okf-react/i18n";
import { CountVisit } from "../components/count-visit";
import { EmptyNotice, NotConfiguredNotice } from "../components/notices";
import { Panorama } from "../components/panorama";
import { LayoutImage } from "../components/layout-image";
import { BundleGrid, FolderGrid } from "../components/tiles";
import { TileArea, TileSize } from "../components/tile-size";
import { getTexts } from "../i18n/server";
import { bundleAddress } from "../lib/addresses";
import { readFeatured } from "../lib/featured";
import { loadLibrary, onlyBundle } from "../lib/load";
import { TILE_STEP_COOKIE, readTileStep } from "../lib/tile-size";

export const dynamic = "force-dynamic";

/**
 * The start page: the featured bundle or map as its head when the admin chose
 * one, else a dark head with the title of the library, then the folders
 * of the top level as tiles and the bundles that stand in no folder;
 * without folders every bundle. The search stands in the bar of the
 * application. A library of one bundle without folders opens it unless
 * something is featured.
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
  const feature = readFeatured(loaded.library);
  if (only && !feature) redirect(bundleAddress(only));
  const { library, tree } = loaded;
  const roots = tree.roots();
  const all = roots.length > 0 && (await searchParams).view === "all";
  const loose = new Set(tree.loose(library.bundles.map((b) => b.slug)));
  const bundles = library.bundles
    .filter((b) => all || loose.has(b.slug))
    .sort((a, b) => a.title.localeCompare(b.title, locale));
  const n = library.bundles.length;
  const step = readTileStep((await cookies()).get(TILE_STEP_COOKIE)?.value);
  // The slider stands once, beside the first heading, and sizes every tile below.
  const size = <TileSize step={step} label={t.tiles.size} />;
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
      <CountVisit page="home" />
      {feature ? (
        <Panorama featured={feature} t={t} />
      ) : (
        <div className="okf-masthead okf-masthead--library">
          <LayoutImage place="library-head">
            <span className="okf-masthead__veil" />
          </LayoutImage>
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
      <TileArea step={step} className="mx-auto max-w-okf-page px-4 pb-10 md:px-6">
        {n === 0 && <EmptyNotice t={t} />}
        {roots.length > 0 && !all && (
          <>
            <div className="okf-part">
              <h2>{t.home.folders}</h2>
              <div className="okf-part__tools">
                {size}
                {views}
              </div>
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
              {(all || roots.length === 0) && (
                <div className="okf-part__tools">
                  {size}
                  {views}
                </div>
              )}
            </div>
            <BundleGrid bundles={bundles} label={t.home.bundles} t={t} />
          </>
        )}
      </TileArea>
    </>
  );
}
