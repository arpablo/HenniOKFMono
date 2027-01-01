import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { conformance, countBySeverity } from "@okfmono/okf/findings";
import { pageByFile } from "@okfmono/okf-index/read";
import {
  CoverageBars,
  FindingCounts,
  FindingFilter,
  FindingsByFile,
  OlderVersions,
  filterFindings,
} from "@okfmono/okf-react/findings";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../../components/notices";
import { getTexts } from "../../../../i18n/server";
import { bundleAddress, findingsAddress, pageAddress } from "../../../../lib/addresses";
import { featureActive } from "../../../../lib/extensions";
import {
  findingFilter,
  coverageOfBundle,
  findingsOfBundle,
  olderNotesOf,
} from "../../../../lib/findings";
import { bundleOf, loadLibrary } from "../../../../lib/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bundle = bundleOf(await loadLibrary(), decodeURIComponent((await params).slug));
  if (!bundle) return {};
  return { title: format((await getTexts()).t.bundleFindings.title, { bundle: bundle.title }) };
}

/**
 * The findings of one bundle: whether it conforms with the version of OKF it is checked against, the counts per
 * severity, a filter by severity and code, and the findings by file, each
 * file with a link to its page. The findings across bundles of the
 * Structured Concept Profile and the pages due for review now are among
 * them. With the feature `older-versions` a section below says what a reader
 * of OKF 0.1 or 0.2 would find; it counts among no findings. Whoever reads the bundle sees this page; it names no path of the
 * server.
 */
export default async function BundleFindingsPage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const bundle = bundleOf(loaded, decodeURIComponent((await params).slug));
  if (!bundle) notFound();
  const F = t.bundleFindings;
  const all = findingsOfBundle(loaded.library, bundle.slug);
  const filter = findingFilter(await searchParams);
  const shown = filterFindings(all, filter);
  const conforms = conformance(all);
  const fileHref = (file: string) => {
    const page = pageByFile(bundle.slug, file);
    return page ? pageAddress(bundle.slug, page.route) : null;
  };
  return (
    <section className="mx-auto max-w-4xl px-4 py-10" data-findings-of={bundle.slug}>
      <p className="text-sm">
        <Link href={bundleAddress(bundle.slug)} className="okf-link">
          {format(F.back, { bundle: bundle.title })}
        </Link>
      </p>
      <h1 className="okf-title mt-4">{format(F.title, { bundle: bundle.title })}</h1>
      <p className="okf-muted">{F.text}</p>
      <dl className="mt-6 border-t border-okf-line text-sm">
        <div className="grid gap-1 border-b border-okf-line py-2 sm:grid-cols-[12rem_1fr]">
          <dt className="text-okf-muted">{F.conformance}</dt>
          <dd className="text-okf-ink" data-conformant={conforms.conformant}>
            {conforms.conformant
              ? format(F.conformant, { version: bundle.checkedVersion })
              : format(F.notConformant, {
                  version: bundle.checkedVersion,
                  n: conforms.errors,
                })}
          </dd>
        </div>
        <div className="grid gap-1 border-b border-okf-line py-2 sm:grid-cols-[12rem_1fr]">
          <dt className="text-okf-muted">{F.counts}</dt>
          <dd className="text-okf-ink">
            <FindingCounts counts={countBySeverity(all)} t={t} />
          </dd>
        </div>
      </dl>
      <div className="mt-8">
        <CoverageBars coverage={coverageOfBundle(bundle.slug)} fileHref={fileHref} t={t} />
      </div>
      <h2 className="mt-10 font-okf-display text-xl font-medium text-okf-ink">{F.counts}</h2>
      <div className="mt-4">
        <FindingFilter
          findings={all}
          value={filter}
          href={(value) => findingsAddress(bundle.slug, value)}
          t={t}
        />
      </div>
      <div className="mt-8">
        <FindingsByFile
          findings={shown}
          fileHref={fileHref}
          ruleHref={(rule) => pageAddress(rule.bundle, rule.route)}
          t={t}
        />
      </div>
      {featureActive("older-versions") && (
        <OlderVersions
          declared={bundle.okfVersion}
          checked={bundle.checkedVersion}
          notes={olderNotesOf(bundle)}
          fileHref={fileHref}
          t={t}
        />
      )}
    </section>
  );
}
