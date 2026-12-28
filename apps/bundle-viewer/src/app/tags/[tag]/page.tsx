import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { normalizeTag, pagesWithTag } from "@okfmono/okf-index/tags";
import { format } from "@okfmono/okf-react/i18n";
import { Paging } from "@okfmono/okf-react/search-results";
import { TaggedPages } from "@okfmono/okf-react/tags";
import { NotConfiguredNotice } from "../../../components/notices";
import { PlaceLayout } from "../../../components/place-layout";
import { getTexts } from "../../../i18n/server";
import { loadLibrary } from "../../../lib/load";
import { pageOfList } from "../../../lib/paging";
import { tagScope } from "../../../lib/tag-scope";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tag: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const tagOf = async (params: Props["params"]) =>
  normalizeTag(decodeURIComponent((await params).tag));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: format(t.tags.withTag, { tag: await tagOf(params) }) };
}

/**
 * The pages with a tag in every bundle, in one bundle or in a folder, by
 * title and then by bundle; a tag no page of the scope carries is 404.
 * Twenty stand on a page, with the paging of the search below them.
 */
export default async function TagPage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const query = await searchParams;
  const scope = tagScope(loaded, query);
  const tag = await tagOf(params);
  const pages = pagesWithTag(tag, scope.filter, locale) ?? [];
  if (pages.length === 0) notFound();
  const list = pageOfList(pages, query, scope.query);
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <PlaceLayout />
      <p className="text-sm">
        <Link href={`/tags${scope.query}`} className="text-okf-accent hover:underline">
          {t.tags.all}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-medium">{format(t.tags.withTag, { tag })}</h1>
      {scope.bundle && (
        <p className="mt-2 text-sm text-okf-muted">
          {format(t.choice.inBundle, { name: scope.bundle.title })}
        </p>
      )}
      {scope.folder && (
        <p className="mt-2 text-sm text-okf-muted">
          {format(t.choice.inFolder, { name: scope.folder.name })}
        </p>
      )}
      <TaggedPages pages={list.entries} tag={tag} t={t} />
      <Paging page={list.page} pages={list.pages} href={list.href} t={t} />
    </section>
  );
}
