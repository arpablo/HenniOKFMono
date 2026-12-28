import type { Metadata } from "next";
import Link from "next/link";
import { typeCounts } from "@okfmono/okf-index/type-pages";
import { format } from "@okfmono/okf-react/i18n";
import { TypeCloud } from "@okfmono/okf-react/tags";
import { BundleChoice } from "../../components/bundle-choice";
import { NotConfiguredNotice } from "../../components/notices";
import { PlaceLayout } from "../../components/place-layout";
import { getTexts } from "../../i18n/server";
import { bundleAddress, folderAddress } from "../../lib/addresses";
import { loadLibrary } from "../../lib/load";
import { tagScope } from "../../lib/tag-scope";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.types.title };
}

/**
 * The types of the concepts of every bundle, of one bundle (`bundle`) or of
 * the bundles of a folder and its subfolders (`folder`), as a cloud; a type
 * leads to its concepts in the same scope.
 */
export default async function TypesPage({ searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const scope = tagScope(loaded, await searchParams);
  const types = typeCounts(scope.filter, locale) ?? [];
  const bundles = [...loaded.library.bundles].sort((a, b) =>
    a.title.localeCompare(b.title, locale),
  );
  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <PlaceLayout />
      <h1 className="text-3xl font-medium">{t.types.title}</h1>
      <p className="mt-2 text-okf-muted">{t.types.intro}</p>
      {(scope.bundle || scope.folder) && (
        <p className="mt-2 text-sm">
          {scope.bundle ? (
            <Link
              href={bundleAddress(scope.bundle.slug)}
              className="text-okf-accent hover:underline"
            >
              {format(t.choice.inBundle, { name: scope.bundle.title })}
            </Link>
          ) : (
            <Link
              href={folderAddress(scope.folder!.id)}
              className="text-okf-accent hover:underline"
            >
              {format(t.choice.inFolder, { name: scope.folder!.name })}
            </Link>
          )}{" "}
          <Link href="/types" className="text-okf-accent underline">
            {t.choice.all}
          </Link>
        </p>
      )}
      <div className="mt-6">
        <BundleChoice
          bundles={bundles}
          active={scope.bundle?.slug ?? null}
          action="/types"
          all
          t={t}
        />
      </div>
      <div className="mt-8">
        <TypeCloud
          types={types}
          href={(type) => `/types/${encodeURIComponent(type)}${scope.query}`}
          t={t}
        />
      </div>
    </section>
  );
}
