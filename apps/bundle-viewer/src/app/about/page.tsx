import path from "node:path";
import type { Metadata } from "next";
import { format } from "@okfmono/okf-react/i18n";
import { FindingGroups } from "@okfmono/okf-react/findings";
import { SourceList } from "@okfmono/okf-react/sources";
import { Instant } from "@okfmono/okf-react/time";
import { NotConfiguredNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { loadBundle } from "../../lib/load";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.aboutPage.title };
}

/** The bundle, its source and every finding, also when the bundle cannot be read. */
export default async function AboutPage() {
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const { current } = loaded;
  const bundle = loaded.state === "ready" ? loaded.bundle : null;
  const A = t.aboutPage;
  // A reader sees the name of the directory or file, not where it lies on the server.
  const hidePath = (text: string) =>
    text.replaceAll(current.config.bundle, path.basename(current.config.bundle));
  const result = current.result && {
    ...current.result,
    source:
      current.result.source.kind === "zip"
        ? { ...current.result.source, file: path.basename(current.result.source.file) }
        : current.result.source.kind === "directory"
          ? {
              ...current.result.source,
              directory: path.basename(current.result.source.directory),
            }
          : current.result.source,
    error: current.result.error && hidePath(current.result.error),
  };
  const findings = current.findings.map((f) => ({ ...f, text: hidePath(f.text) }));
  const rows: Array<[string, React.ReactNode]> = bundle
    ? [
        [A.bundle, bundle.title],
        [A.okfVersion, bundle.okfVersion ?? "—"],
        [A.pages, String(bundle.concepts + bundle.otherPages)],
        [
          A.conformance,
          bundle.conformanceErrors === 0
            ? format(A.conformant, { version: bundle.okfVersion ?? "0.3" })
            : format(A.notConformant, { n: bundle.conformanceErrors }),
        ],
      ]
    : [];
  if (current.builtAt) {
    rows.push([A.builtAt, <Instant key="at" iso={current.builtAt} locale={locale} />]);
  }
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-medium">{A.title}</h1>
      {bundle?.description && <p className="mt-4 text-lg">{bundle.description}</p>}
      {rows.length > 0 && (
        <dl className="mt-6 border-t border-okf-line text-sm">
          {rows.map(([name, value]) => (
            <div
              key={name}
              className="grid gap-1 border-b border-okf-line py-2 sm:grid-cols-[12rem_1fr]"
            >
              <dt className="text-okf-muted">{name}</dt>
              <dd className="text-okf-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <h2 className="mt-10 text-xl font-medium">{A.source}</h2>
      <div className="mt-4">
        {result && <SourceList results={[result]} locale={locale} t={t} />}
      </div>
      <h2 className="mt-10 text-xl font-medium">{A.findings}</h2>
      <div className="mt-4">
        <FindingGroups findings={findings} t={t} />
      </div>
    </section>
  );
}
