import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { decodeSegments } from "@okfmono/okf/addresses";
import { commentsOnCopies, listComments } from "@okfmono/okf-comments/comments";
import { extensionOn, getPage, pageByRoute } from "@okfmono/okf-index/read";
import { bundleView } from "@okfmono/okf-index/view";
import { currentVisitor } from "@okfmono/okf-next/session";
import { Comments } from "../../../../../components/comments";
import { embeddedPages } from "../../../../../components/embeds";
import { NotConfiguredNotice } from "../../../../../components/notices";
import { ReadingPage } from "../../../../../components/reading-page";
import { getTexts } from "../../../../../i18n/server";
import { mapParam } from "../../../../../lib/addresses";
import { getEmbedView } from "../../../../../lib/embed-view";
import { setEmbedView } from "../../../../actions";
import { bundleOf, loadLibrary } from "../../../../../lib/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string; route?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * The address is looked up in the index; it never becomes a file path.
 * Without a route it is the root `index.md`, or the start page of the
 * outline of a bundle without one.
 */
async function find(params: Props["params"], locale?: string) {
  const loaded = await loadLibrary(locale);
  const { slug, route = [] } = await params;
  const bundle = bundleOf(loaded, decodeURIComponent(slug));
  const at = decodeSegments(route);
  const page = !bundle
    ? null
    : (pageByRoute(bundle.slug, at) ??
      (at === "" && bundle.startPage ? getPage(bundle.slug, bundle.startPage) : null));
  return { loaded, bundle, page };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await find(params);
  return page ? { title: page.title, description: page.description ?? undefined } : {};
}

export default async function Page({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const { loaded, bundle, page } = await find(params, locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (!bundle) notFound();
  const folders = loaded.tree.of(bundle.slug).map((f) => loaded.tree.path(f.id));
  const comments = page && (
    <Comments bundle={bundle.slug} route={page.route} locale={locale} t={t} />
  );
  // A comment stays with its bundle; the copies elsewhere only say how many they hold.
  const copyComments = page?.scp?.id
    ? await commentsOnCopies(await currentVisitor(), bundle.slug, page.route).catch(() => [])
    : [];
  // A comment stays with the concept it was written on; a page that takes
  // the concept in only says how many there are.
  const embedComments = new Map<string, number>();
  if (page && extensionOn("embeds")) {
    const visitor = await currentVisitor();
    for (const p of embeddedPages(bundle, bundleView(bundle), page)) {
      const open = await listComments(visitor, {
        page: { bundle: bundle.slug, route: p.route },
        states: ["open"],
      }).catch(() => []);
      embedComments.set(p.file, open.length);
    }
  }
  return (
    <ReadingPage
      bundle={bundle}
      page={page}
      folders={folders}
      comments={comments}
      copyComments={copyComments}
      map={mapParam(await searchParams)}
      embeds={{ view: await getEmbedView(), action: setEmbedView, comments: embedComments }}
      locale={locale}
      t={t}
    />
  );
}
