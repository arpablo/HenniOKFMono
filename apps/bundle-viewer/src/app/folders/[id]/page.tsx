import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotConfiguredNotice } from "../../../components/notices";
import { BundleGrid, FolderGrid } from "../../../components/tiles";
import { getTexts } from "../../../i18n/server";
import { folderAddress } from "../../../lib/addresses";
import { loadLibrary } from "../../../lib/load";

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
  const F = t.folderPage;
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label={F.way} className="text-sm text-okf-muted">
        <ol className="flex flex-wrap gap-1">
          <li>
            <Link href="/" className="hover:text-okf-accent">
              {t.app.home}
            </Link>
          </li>
          {way.slice(0, -1).map((f) => (
            <li key={f.id} className="before:mr-1 before:content-['›']">
              <Link href={folderAddress(f.id)} className="hover:text-okf-accent">
                {f.name}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-okf-muted">
        {t.tiles.folder}
      </p>
      <h1 className="mt-1 text-3xl font-medium">{folder.name}</h1>
      <form action="/search" method="get" role="search" className="mt-6 flex max-w-xl gap-2">
        <input type="hidden" name="folder" value={folder.id} />
        <label htmlFor="folder-q" className="sr-only">
          {F.search}
        </label>
        <input
          id="folder-q"
          type="search"
          name="q"
          placeholder={F.search}
          className="min-w-0 flex-1 rounded-okf border border-okf-faint bg-okf-canvas px-3 py-2 text-okf-ink"
        />
        <button
          type="submit"
          className="rounded-okf bg-okf-accent px-4 py-2 font-medium text-okf-canvas hover:bg-okf-accent-hover"
        >
          {t.searchPage.submit}
        </button>
      </form>
      <p className="mt-3 text-sm">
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
      {subfolders.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-xl font-medium">{F.subfolders}</h2>
          <FolderGrid
            folders={subfolders}
            tree={tree}
            images={library.images}
            label={F.subfolders}
            t={t}
          />
        </>
      )}
      {bundles.length > 0 && (
        <>
          <h2 className="mt-10 mb-4 text-xl font-medium">{F.bundles}</h2>
          <BundleGrid bundles={bundles} label={F.bundles} t={t} />
        </>
      )}
      {subfolders.length === 0 && bundles.length === 0 && <p className="mt-10">{F.empty}</p>}
    </section>
  );
}
