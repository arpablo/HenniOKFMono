import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { decodeSegments } from "@okfmono/okf/addresses";
import { pageByRoute } from "@okfmono/okf-index/read";
import { Comments } from "../../../../../components/comments";
import { NotConfiguredNotice } from "../../../../../components/notices";
import { ReadingPage } from "../../../../../components/reading-page";
import { getTexts } from "../../../../../i18n/server";
import { bundleOf, loadLibrary } from "../../../../../lib/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string; route: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** The address is looked up in the index; it never becomes a file path. */
async function find(params: Props["params"], locale?: string) {
  const loaded = await loadLibrary(locale);
  const { slug, route } = await params;
  const bundle = bundleOf(loaded, decodeURIComponent(slug));
  const page = bundle ? pageByRoute(bundle.slug, decodeSegments(route)) : null;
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
    <Comments
      bundle={bundle.slug}
      route={page.route}
      searchParams={searchParams}
      locale={locale}
      t={t}
    />
  );
  return (
    <ReadingPage
      bundle={bundle}
      page={page}
      folders={folders}
      comments={comments}
      locale={locale}
      t={t}
    />
  );
}
