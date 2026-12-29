import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { conceptsOfType } from "@okfmono/okf-index/type-pages";
import { vocabulary } from "@okfmono/okf-index/vocabulary";
import { format } from "@okfmono/okf-react/i18n";
import { Paging } from "@okfmono/okf-react/search-results";
import { TaggedPages } from "@okfmono/okf-react/tags";
import { Definitions } from "../../../components/definitions";
import { NotConfiguredNotice } from "../../../components/notices";
import { PlaceLayout } from "../../../components/place-layout";
import { getTexts } from "../../../i18n/server";
import { bundleAddress, typeAddress } from "../../../lib/addresses";
import { loadLibrary } from "../../../lib/load";
import { pageOfList } from "../../../lib/paging";
import { tagScope } from "../../../lib/tag-scope";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const typeOf = async (params: Props["params"]) => decodeURIComponent((await params).type);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: format(t.tags.typeLink, { type: await typeOf(params) }) };
}

/**
 * The concepts of one type, in one bundle (`?bundle=`), in a folder or in
 * every bundle, by title and then by bundle; a type no concept of the scope
 * carries and nobody defines is 404. An alias of the vocabulary leads to the
 * concepts of the type it stands for, and the definition stands above them. Scoped, a link leads to the same type in every bundle.
 * Twenty stand on a page, with the paging of the search below them.
 */
export default async function TypePage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const query = await searchParams;
  const scope = tagScope(loaded, query);
  const terms = vocabulary();
  const type = terms.asked("type", await typeOf(params), scope.filter);
  const definitions = terms.explain("type", type, scope.filter);
  const pages = conceptsOfType(type, scope.filter, locale) ?? [];
  if (pages.length === 0 && definitions.length === 0) notFound();
  const list = pageOfList(pages, query, scope.query);
  const heading = format(t.tags.typeLink, { type });
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <PlaceLayout />
      <p className="text-sm">
        <Link href={`/types${scope.query}`} className="text-okf-accent hover:underline">
          {t.types.all}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-medium">{heading}</h1>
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
      {(scope.bundle || scope.folder) && (
        <p className="mt-2 text-sm">
          <Link href={typeAddress(type)} className="text-okf-accent hover:underline">
            {t.typePage.allBundles}
          </Link>
        </p>
      )}
      <Definitions definitions={definitions} t={t} />
      {pages.length === 0 && <p className="mt-6 text-okf-muted">{t.definitions.unused}</p>}
      <TaggedPages
        pages={list.entries}
        tag={type}
        label={heading}
        bundleHref={bundleAddress}
        t={t}
      />
      <Paging page={list.page} pages={list.pages} href={list.href} t={t} />
    </section>
  );
}
