import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage, pageByRoute } from "@okfmono/okf-index/read";
import { Comments } from "../../../components/comments";
import { NotConfiguredNotice } from "../../../components/notices";
import { ReadingPage } from "../../../components/reading-page";
import { getTexts } from "../../../i18n/server";
import { bundleOf, loadLibrary } from "../../../lib/load";
import { mapParam } from "../../../lib/addresses";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bundle = bundleOf(await loadLibrary(), decodeURIComponent((await params).slug));
  return bundle ? { title: bundle.title } : {};
}

/** The start of a bundle: its root `index.md`, or the start page of its outline. */
export default async function BundlePage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const bundle = bundleOf(loaded, decodeURIComponent((await params).slug));
  if (!bundle) notFound();
  const page =
    pageByRoute(bundle.slug, "") ??
    (bundle.startPage ? getPage(bundle.slug, bundle.startPage) : null);
  const folders = loaded.tree.of(bundle.slug).map((f) => loaded.tree.path(f.id));
  const comments = page && (
    <Comments bundle={bundle.slug} route={page.route} locale={locale} t={t} />
  );
  return (
    <ReadingPage
      bundle={bundle}
      page={page}
      folders={folders}
      comments={comments}
      map={mapParam(await searchParams)}
      locale={locale}
      t={t}
    />
  );
}
