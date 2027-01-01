import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Magnifier } from "@okfmono/okf-react/search-field";
import { NotConfiguredNotice } from "../../../components/notices";
import { LayoutImage } from "../../../components/layout-image";
import { BundleGrid, FolderGrid } from "../../../components/tiles";
import { TileArea, TileSize } from "../../../components/tile-size";
import { getTexts } from "../../../i18n/server";
import { folderAddress } from "../../../lib/addresses";
import { loadLibrary } from "../../../lib/load";
import { TILE_STEP_COOKIE, readTileStep } from "../../../lib/tile-size";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await loadLibrary();
  const folder = loaded.state === "ready" ? loaded.tree.get((await params).id) : null;
  return folder ? { title: folder.name } : {};
}

/** A folder: the way to it, its subfolders and its bundles, and a search inside it. */
export default async function FolderPage({ params }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const { library, tree } = loaded;
  const id = decodeURIComponent((await params).id);
  const folder = tree.get(id);
  if (!folder) notFound();
  const way = tree.path(id);
  const subfolders = tree.under(id);
  const slugs = new Set(tree.bundles(id));
  const bundles = library.bundles
    .filter((b) => slugs.has(b.slug))
    .sort((a, b) => a.title.localeCompare(b.title, locale));
  const step = readTileStep((await cookies()).get(TILE_STEP_COOKIE)?.value);
  const size = <TileSize step={step} label={t.tiles.size} />;
  const F = t.folderPage;
  return (
    <>
      <div className="okf-bundle-head okf-folder-head">
        <LayoutImage place="folder-head" />
        <div className="mx-auto max-w-okf-page px-4 pt-8 pb-12 md:px-6">
          <nav aria-label={F.way} className="okf-breadcrumbs">
            <ol>
              <li>
                <Link href="/">{t.app.home}</Link>
              </li>
              {way.slice(0, -1).map((f) => (
                <li key={f.id}>
                  <Link href={folderAddress(f.id)}>{f.name}</Link>
                </li>
              ))}
              <li aria-current="page">{folder.name}</li>
            </ol>
          </nav>
          <p className="okf-eyebrow mt-8">{t.tiles.folder}</p>
          <h1>{folder.name}</h1>
          {folder.description && (
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-okf-text">
              {folder.description}
            </p>
          )}
          <span className="accent-rule mt-6 block" />
          <form action="/search" method="get" role="search" className="mt-8 max-w-xl">
            <input type="hidden" name="folder" value={folder.id} />
            <label htmlFor="folder-q" className="sr-only">
              {F.search}
            </label>
            <div className="okf-seek">
              <Magnifier />
              <input id="folder-q" type="search" name="q" placeholder={F.search} />
              <button type="submit">{t.searchPage.submit}</button>
            </div>
          </form>
          <p className="mt-4 text-sm">
            <Link
              href={`/tags?folder=${encodeURIComponent(folder.id)}`}
              className="text-okf-accent hover:underline"
            >
              {F.tags}
            </Link>
            {" · "}
            <Link
              href={`/types?folder=${encodeURIComponent(folder.id)}`}
              className="text-okf-accent hover:underline"
            >
              {F.types}
            </Link>
          </p>
        </div>
      </div>
      <TileArea step={step} className="mx-auto max-w-okf-page px-4 pb-10 md:px-6">
        {subfolders.length > 0 && (
          <>
            <div className="okf-part">
              <h2>{F.subfolders}</h2>
              {size}
            </div>
            <FolderGrid
              folders={subfolders}
              tree={tree}
              images={library.images}
              bundles={library.bundles}
              label={F.subfolders}
              t={t}
            />
          </>
        )}
        {bundles.length > 0 && (
          <>
            <div className="okf-part">
              <h2>{F.bundles}</h2>
              {subfolders.length === 0 && size}
            </div>
            <BundleGrid bundles={bundles} label={F.bundles} t={t} />
          </>
        )}
        {subfolders.length === 0 && bundles.length === 0 && (
          <div className="okf-play-empty mt-10">
            <LayoutImage place="empty" loading="lazy" />
            <p>{F.empty}</p>
          </div>
        )}
      </TileArea>
    </>
  );
}
