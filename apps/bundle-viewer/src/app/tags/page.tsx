import type { Metadata } from "next";
import Link from "next/link";
import { tagCloud } from "@okfmono/okf-index/tags";
import { format } from "@okfmono/okf-react/i18n";
import { TagCloud } from "@okfmono/okf-react/tags";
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
  return { title: t.tags.title };
}

/**
 * The tag cloud of every bundle, of one bundle (`bundle`) or of the bundles
 * of a folder and its subfolders (`folder`); a tag leads to its pages in
 * the same scope.
 */
export default async function TagsPage({ searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const scope = tagScope(loaded, await searchParams);
  const tags = tagCloud(scope.filter, locale) ?? [];
  const bundles = [...loaded.library.bundles].sort((a, b) =>
    a.title.localeCompare(b.title, locale),
  );
  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <PlaceLayout />
      <h1 className="text-3xl font-medium">{t.tags.title}</h1>
      <p className="mt-2 text-okf-muted">{t.tags.intro}</p>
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
          <Link href="/tags" className="text-okf-accent underline">
            {t.choice.all}
          </Link>
        </p>
      )}
      <div className="mt-6">
        <BundleChoice
          bundles={bundles}
          active={scope.bundle?.slug ?? null}
          action="/tags"
          all
          t={t}
        />
      </div>
      <div className="mt-8">
        <TagCloud
          tags={tags}
          href={(tag) => `/tags/${encodeURIComponent(tag)}${scope.query}`}
          t={t}
        />
      </div>
    </section>
  );
}
