import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { normalizeTag, pagesWithTag } from "@okfmono/okf-index/tags";
import { format } from "@okfmono/okf-react/i18n";
import { TaggedPages } from "@okfmono/okf-react/tags";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { loadLibrary } from "../../../lib/load";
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
 */
export default async function TagPage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const scope = tagScope(loaded, await searchParams);
  const tag = await tagOf(params);
  const pages = pagesWithTag(tag, scope.filter, locale) ?? [];
  if (pages.length === 0) notFound();
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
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
      <TaggedPages pages={pages} tag={tag} t={t} />
    </section>
  );
}
