import type { Metadata } from "next";
import Link from "next/link";
import { bundleGraph } from "@okfmono/okf-index/graph";
import { GraphView } from "@okfmono/okf-react/graph-view";
import { BundleChoice } from "../../components/bundle-choice";
import { GraphOptions } from "../../components/graph-options";
import { EmptyNotice, NotConfiguredNotice } from "../../components/notices";
import { PlaceLayout } from "../../components/place-layout";
import { getTexts } from "../../i18n/server";
import { bundleAddress } from "../../lib/addresses";
import { graphChoice } from "../../lib/graph-choice";
import { bundleOf, loadLibrary } from "../../lib/load";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.graphPage.title };
}

/**
 * The graph of one bundle, chosen in a list (a graph never leaves its
 * bundle); without a choice the first bundle by title. With the choice of
 * index files, of the log and of pages without links, each on its own and
 * in effect at once.
 */
export default async function GraphPage({ searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const raw = await searchParams;
  const bundles = [...loaded.library.bundles].sort((a, b) =>
    a.title.localeCompare(b.title, locale),
  );
  const bundle = bundleOf(loaded, [raw.bundle ?? ""].flat()[0]) ?? bundles[0] ?? null;
  const G = t.graphPage;
  if (!bundle) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-medium">{G.title}</h1>
        <EmptyNotice t={t} />
      </section>
    );
  }
  const options = graphChoice(raw);
  const data = bundleGraph(bundle.slug, options);
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <PlaceLayout />
      <h1 className="text-3xl font-medium">{G.title}</h1>
      <p className="mt-2 text-okf-muted">{G.intro}</p>
      <div className="mt-6">
        <BundleChoice bundles={bundles} active={bundle.slug} action="/graph" t={t} />
      </div>
      <p className="mt-4 text-sm">
        <Link href={bundleAddress(bundle.slug)} className="text-okf-accent hover:underline">
          {bundle.title}
        </Link>
      </p>
      <div className="mt-4">
        <GraphOptions
          action="/graph"
          fields={{ bundle: bundle.slug }}
          options={options}
          labels={{
            options: G.options,
            apply: G.apply,
            index: G.index,
            log: G.log,
            orphans: G.orphans,
          }}
        />
      </div>
      <div className="mt-6">{data && <GraphView data={data} t={{ graph: t.graph }} />}</div>
    </section>
  );
}
