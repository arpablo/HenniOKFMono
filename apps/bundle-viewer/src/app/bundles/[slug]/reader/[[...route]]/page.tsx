import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { decodeSegments } from "@okfmono/okf/addresses";
import { pageNavigation, treeSequence } from "@okfmono/okf-index/view";
import { Breadcrumbs } from "@okfmono/okf-react/navigation";
import { MapReader } from "../../../../../components/map-reader";
import { NotConfiguredNotice } from "../../../../../components/notices";
import { getTexts } from "../../../../../i18n/server";
import {
  ebookAddress,
  folderAddress,
  pageAddress,
  printAddress,
} from "../../../../../lib/addresses";
import { featureActive } from "../../../../../lib/extensions";
import { loadLibrary } from "../../../../../lib/load";
import { mapEntry } from "../../../../../lib/map-entry";
import { openMap } from "../../../../../lib/open-map";
import { readConcepts } from "./actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; route?: string[] }> };

async function find(params: Props["params"]) {
  const { slug, route } = await params;
  return openMap(decodeURIComponent(slug), decodeSegments(route ?? []));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const open = await find(params);
  return open ? { title: open.map.title, description: open.page.description ?? undefined } : {};
}

/**
 * The reader of a map (a concept of the type `OKF-Map`), or of an `index.md` as
 * the map it makes with every index below it: its outline fills the
 * page, and each concept opens and closes in its place. The title of the map
 * is the first heading, the entries and the headings inside the concepts
 * follow by their depth. The head stays while the text scrolls. 404 while
 * the feature `reader` is off, for a map also while the extension `maps` is.
 */
export default async function MapReaderPage({ params }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const open = await find(params);
  if (!open) notFound();
  const { bundle, map, isIndex, tree, page, reading, entries } = open;
  const slug = bundle.slug;
  // The way to read the same page by page: an index begins at its first concept.
  const start = treeSequence(tree)
    .map((id) => reading.view.byId.get(id))
    .find((p) => p !== undefined && p.kind !== "index");
  const pages = isIndex
    ? pageAddress(slug, (start ?? page).route)
    : mapEntry(reading.view, map).href;
  const folders = loaded.tree.of(slug)[0];
  const place = folders ? loaded.tree.path(folders.id) : [];
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <article data-map-reader={map.title}>
        <MapReader
          key={`${slug}/${map.route}`}
          entries={entries}
          load={readConcepts.bind(null, slug, map.route)}
          storageKey={`okf-reader:${slug}/${map.route}`}
          unfolds={featureActive("page-turn")}
          labels={t.reader}
          head={{
            title: map.title,
            labels: t.reading.head,
            above: (
              <>
                <Breadcrumbs
                  navigation={pageNavigation(reading.view, page.pageId)}
                  place={[
                    { title: t.libraryHome.library, href: "/" },
                    ...place.map((f) => ({
                      title: f.name,
                      href: folderAddress(f.id),
                      folder: true,
                    })),
                  ]}
                  t={t}
                />
                <p className="okf-eyebrow mt-5">
                  {isIndex ? t.reader.indexLabel : t.reader.label}
                </p>
              </>
            ),
            about: (
              <>
                <div className="accent-rule mt-3" aria-hidden />
                {page.description && (
                  <p className="mt-4 text-xl leading-relaxed text-okf-text">
                    {page.description}
                  </p>
                )}
              </>
            ),
            actions: (
              <>
                <span>{t.reader.hint}</span>
                <Link href={pages} className="okf-link">
                  {t.reader.pages} <span aria-hidden>→</span>
                </Link>
                {featureActive("ebook") && entries.length > 0 && (
                  <a
                    href={ebookAddress(slug, map.route)}
                    download
                    title={t.ebook.hint}
                    className="okf-page-panel-button"
                  >
                    {t.ebook.download}
                  </a>
                )}
                {featureActive("pdf") && entries.length > 0 && (
                  <a
                    href={printAddress(slug, map.route)}
                    title={t.print.hint}
                    className="okf-page-panel-button"
                  >
                    {t.print.open}
                  </a>
                )}
              </>
            ),
          }}
        />
      </article>
    </main>
  );
}
