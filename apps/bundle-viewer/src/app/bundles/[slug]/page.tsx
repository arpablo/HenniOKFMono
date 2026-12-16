import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BundleHome } from "../../../components/bundle-home";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { collectionLayout } from "../../../lib/layout";
import { bundleOf, loadLibrary } from "../../../lib/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bundle = bundleOf(await loadLibrary(), decodeURIComponent((await params).slug));
  return bundle ? { title: bundle.title, description: bundle.description ?? undefined } : {};
}

/**
 * The start page of a bundle: the ways into its pages, its tools and, for
 * the admin, what concerns the bundle as a whole. Its root `index.md` is
 * read under `/bundles/<slug>/read`.
 */
export default async function BundlePage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const bundle = bundleOf(loaded, decodeURIComponent((await params).slug));
  if (!bundle) notFound();
  const folders = loaded.tree.of(bundle.slug).map((f) => loaded.tree.path(f.id));
  const asked = (await searchParams).visibility;
  const visibility = asked === "saved" || asked === "error" ? asked : null;
  return (
    <BundleHome
      bundle={bundle}
      loaded={loaded}
      folders={folders}
      visibility={visibility}
      layout={await collectionLayout()}
      t={t}
    />
  );
}
