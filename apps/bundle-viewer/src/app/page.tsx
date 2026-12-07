import { redirect } from "next/navigation";
import { format } from "@okfmono/okf-react/i18n";
import { EmptyNotice, NotConfiguredNotice } from "../components/notices";
import { BundleGrid, FolderGrid } from "../components/tiles";
import { getTexts } from "../i18n/server";
import { bundleAddress } from "../lib/addresses";
import { loadLibrary, onlyBundle } from "../lib/load";

export const dynamic = "force-dynamic";

/**
 * The start page: the folders of the top level as tiles, then the bundles
 * that stand in no folder; without folders every bundle. A library of one
 * bundle without folders opens that bundle at once.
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
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-medium">{library.title ?? t.app.title}</h1>
      {n > 0 && (
        <p className="mt-2 text-okf-muted">
          {n === 1 ? t.home.introOne : format(t.home.intro, { n })}
        </p>
      )}
      {n === 0 && <EmptyNotice t={t} />}
      {roots.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-xl font-medium">{t.home.folders}</h2>
          <FolderGrid
            folders={roots}
            tree={tree}
            images={library.images}
            label={t.home.folders}
            t={t}
          />
        </>
      )}
      {bundles.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-xl font-medium">{t.home.bundles}</h2>
          <BundleGrid bundles={bundles} label={t.home.bundles} t={t} />
        </>
      )}
    </section>
  );
}
