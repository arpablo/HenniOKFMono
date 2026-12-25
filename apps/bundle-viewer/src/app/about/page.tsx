import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { FindingSummary, FindingsByBundle } from "@okfmono/okf-react/findings";
import { format } from "@okfmono/okf-react/i18n";
import { SourceList } from "@okfmono/okf-react/sources";
import { Instant } from "@okfmono/okf-react/time";
import type { SourceResult } from "@okfmono/okf-sources/load";
import { placeOf, tokenFromEnvironment, withPlace } from "@okfmono/okf-sources/source";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { ReadNowButton } from "@okfmono/okf-react/status";
import { NotConfiguredNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { bundleAddress, findingsAddress } from "../../lib/addresses";
import { findingRows, pathHider } from "../../lib/findings";
import { loadLibrary } from "../../lib/load";
import { readSourcesNow } from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.aboutPage.title };
}

/** What a reader learns of a web service that could not be read as a whole; English, like a finding. */
const SERVICE_FAILED = "The service was not read completely.";

/**
 * The library: its bundles with their conformance, the library file and
 * what is wrong with it, the sources, and the bundles that have findings,
 * each with a link to its page of findings. A reader sees the
 * names of directories and files, never where they lie on the server, and
 * of a web service that failed only that it did: the reason may name a
 * bundle that waits for its release.
 * Whoever may see the status (the admin) reads the sources anew here with
 * "Read now", as on the status page.
 */
export default async function AboutPage() {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const { library, tree } = loaded;
  const A = t.aboutPage;
  const hidePath = pathHider(library.config);
  const who = await currentVisitor();
  const admin = who !== null && can(who.role, "status");
  const guarded = new Set(
    admin
      ? []
      : library.results.filter((r) => r.source.kind === "service").map((r) => r.source.id),
  );
  const results: SourceResult[] = library.results.map((r) => {
    const { local, value } = placeOf(r.source);
    return {
      ...r,
      source: local ? withPlace(r.source, path.basename(value)) : r.source,
      error: r.error && (guarded.has(r.source.id) ? SERVICE_FAILED : hidePath(r.error)),
    };
  });
  // The findings of a bundle stand on its own page; here only those of the sources.
  const findings = library.findings
    .filter((f) => f.bundle === null)
    .map((f) => ({
      ...f,
      text: f.scope && guarded.has(f.scope) ? SERVICE_FAILED : hidePath(f.text),
    }));
  const pages = library.bundles.reduce((n, b) => n + b.concepts + b.otherPages, 0);
  const rows: Array<[string, React.ReactNode]> = [
    [A.file, path.basename(library.config.file)],
    [A.bundles, String(library.bundles.length)],
    [A.pages, String(pages)],
    [A.folders, String(library.folders.length)],
  ];
  if (library.builtAt) {
    rows.push([A.builtAt, <Instant key="at" iso={library.builtAt} locale={locale} />]);
  }
  // To a reader a hidden bundle would look like one that left; only the admin can tell and repair it.
  const orphans = admin ? tree.orphans() : [];
  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-medium">{A.title}</h1>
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
      {admin && <ReadNowButton action={readSourcesNow} t={t} />}
      {library.bundles.length > 0 && (
        <div className="mt-10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="mb-3 text-left text-xl font-medium text-okf-ink">
              {A.bundleTable}
            </caption>
            <thead className="text-okf-muted">
              <tr className="border-b border-okf-line">
                <th scope="col" className="py-2 pr-4 font-medium">
                  {A.bundle}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {A.version}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {A.pages}
                </th>
                <th scope="col" className="py-2 font-medium">
                  {A.conformance}
                </th>
              </tr>
            </thead>
            <tbody>
              {library.bundles.map((b) => (
                <tr key={b.slug} className="border-b border-okf-line" data-bundle={b.slug}>
                  <th scope="row" className="py-2 pr-4 font-normal">
                    <Link
                      href={bundleAddress(b.slug)}
                      className="text-okf-accent hover:underline"
                    >
                      {b.title}
                    </Link>
                  </th>
                  <td className="py-2 pr-4">{b.okfVersion ?? "—"}</td>
                  <td className="py-2 pr-4">{b.concepts + b.otherPages}</td>
                  <td className="py-2">
                    <Link
                      href={findingsAddress(b.slug)}
                      className="text-okf-accent hover:underline"
                    >
                      {b.conformanceErrors === 0
                        ? A.yes
                        : format(A.no, { n: b.conformanceErrors })}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2 className="mt-10 text-xl font-medium">{A.errors}</h2>
      {library.errors.length === 0 ? (
        <p className="mt-4 text-sm">{A.noErrors}</p>
      ) : (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm" lang="en">
          {library.errors.map((e) => (
            <li key={e}>{hidePath(e)}</li>
          ))}
        </ul>
      )}
      {orphans.length > 0 && (
        <>
          <h2 className="mt-10 text-xl font-medium">{A.orphans}</h2>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
            {orphans.map(({ folder, slugs }) => (
              <li key={folder.id}>
                {format(A.orphan, { folder: folder.name, slugs: slugs.join(", ") })}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 className="mt-10 text-xl font-medium">{A.sources}</h2>
      <div className="mt-4">
        <SourceList
          results={results}
          locale={locale}
          tokenSet={(s) => tokenFromEnvironment(s) !== null}
          t={t}
        />
      </div>
      <h2 className="mt-10 text-xl font-medium">{A.findings}</h2>
      <div className="mt-4">
        <p className="okf-muted">{A.findingsText}</p>
        <div className="mt-4 overflow-x-auto">
          <FindingSummary rows={findingRows(library)} t={t} />
        </div>
        {findings.length > 0 && (
          <div className="mt-8" data-findings="sources">
            <FindingsByBundle findings={findings} t={t} />
          </div>
        )}
      </div>
    </section>
  );
}
