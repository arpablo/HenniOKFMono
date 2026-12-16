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
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bundle = bundleOf(await loadLibrary(), decodeURIComponent((await params).slug));
  return bundle ? { title: bundle.title, description: bundle.description ?? undefined } : {};
}

/**
 * The start page of a bundle: where it stands, the ways into its pages and
 * its views, and for the admin the switch that features it. Its root `index.md` is
 * read under `/bundles/<slug>/read`.
 */
export default async function BundlePage({ params }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const bundle = bundleOf(loaded, decodeURIComponent((await params).slug));
  if (!bundle) notFound();
  const folders = loaded.tree.of(bundle.slug).map((f) => loaded.tree.path(f.id));
  return (
    <BundleHome
      bundle={bundle}
      loaded={loaded}
      folders={folders}
      layout={await collectionLayout()}
      t={t}
    />
  );
}
