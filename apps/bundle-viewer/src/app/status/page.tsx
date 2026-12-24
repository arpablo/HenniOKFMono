import type { Metadata } from "next";
import { pageRequires } from "@okfmono/okf-next/session";
import { STATUS_PATH } from "@okfmono/okf-next/paths";
import { buildRows, instanceRows } from "@okfmono/okf-next/status";
import { fill } from "@okfmono/okf-react/fill";
import { FindingSummary, FindingsByBundle } from "@okfmono/okf-react/findings";
import { format } from "@okfmono/okf-react/i18n";
import { SourceList } from "@okfmono/okf-react/sources";
import { ReadNowButton, type StatusRow, StatusRows } from "@okfmono/okf-react/status";
import { Instant } from "@okfmono/okf-react/time";
import { tokenFromEnvironment } from "@okfmono/okf-sources/source";
import { NotConfiguredNotice } from "../../components/notices";
import { VisitTable } from "../../components/visit-table";
import { getTexts } from "../../i18n/server";
import { SOURCES_PATH } from "../../lib/addresses";
import { backupProblem, readBackupState } from "../../lib/backup";
import { dataDirectory } from "../../lib/config";
import { findingRows } from "../../lib/findings";
import { FALLBACK_URL, ensureInstance } from "../../lib/instance";
import { RELEASES } from "../../lib/install-guide";
import { buildingSince } from "../../lib/library";
import { loadLibrary } from "../../lib/load";
import { semanticStatus } from "../../lib/semantic";
import { semanticRows } from "../../lib/semantic-rows";
import { visitSummary } from "../../lib/visits";
import { readSourcesNow } from "../account-actions";

export const dynamic = "force-dynamic";

/** The days the table of the visits lists, and those its sum covers. */
const VISIT_DAYS = { listed: 14, sumDays: 30 };

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.status.title };
}

/**
 * The state of the instance for the admin: the last reading with "Read
 * now", the sources, the bundles that have findings with a link to the
 * findings of each, the semantic search, the findings of the sources, the
 * visits per day, the configuration and the build. Unlike the page about the library it shows the paths on the server.
 */
export default async function StatusPage() {
  await ensureInstance();
  await pageRequires("status", STATUS_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const { library } = loaded;
  const S = t.status;
  const run = library.run;
  // The findings of a bundle stand on its own page; here only those of the sources.
  const rows = findingRows(library);
  const ofSources = library.findings.filter((f) => f.bundle === null);
  const reading: StatusRow[] = [
    { name: S.lastRead, value: run ? <Instant iso={run.at} locale={locale} /> : S.never },
  ];
  const building = buildingSince();
  if (building) {
    reading.unshift({
      name: S.building,
      value: fill(S.buildingSince, { time: <Instant iso={building} locale={locale} /> }),
      hint: S.buildingHint,
    });
  }
  if (run) {
    reading.push(
      { name: S.duration, value: format(S.durationValue, { ms: run.durationMs }) },
      { name: S.index, value: run.built ? S.builtNew : S.kept },
      {
        name: S.result,
        value: run.failure
          ? fill(S.failedAt, { time: <Instant iso={run.failure.at} locale={locale} /> })
          : S.succeeded,
        // The message comes from the reading and stays English, like the logs.
        hint: run.failure ? <span lang="en">{run.failure.error}</span> : undefined,
      },
    );
  }
  if (library.builtAt) {
    reading.push({ name: S.builtAt, value: <Instant iso={library.builtAt} locale={locale} /> });
  }
  reading.push(
    {
      name: S.contents,
      value: format(S.contentsValue, {
        bundles: library.bundles.length,
        pages: library.bundles.reduce((n, b) => n + b.concepts + b.otherPages, 0),
        findings:
          ofSources.length +
          rows.reduce((n, r) => n + r.counts.error + r.counts.warning + r.counts.info, 0),
      }),
    },
    {
      name: S.interval,
      value: format(S.intervalValue, { n: library.config.refreshMs / 1000 }),
      hint: "OKF_REFRESH_SECONDS",
    },
  );
  const B = t.backupStatus;
  const backup = readBackupState(dataDirectory());
  const problem = backupProblem(backup, new Date());
  const backupRows: StatusRow[] = backup
    ? [
        {
          name: B.last,
          value: backup.lastSuccess ? (
            <Instant iso={backup.lastSuccess} locale={locale} />
          ) : (
            B.never
          ),
          hint: problem === "overdue" ? format(B.overdue, { n: backup.everyHours }) : undefined,
        },
        {
          name: B.result,
          value: backup.ok
            ? B.succeeded
            : fill(B.failedAt, { time: <Instant iso={backup.at} locale={locale} /> }),
          // Written by the backup, in English like the logs.
          hint: backup.error ? <span lang="en">{backup.error}</span> : undefined,
        },
      ]
    : [{ name: B.last, value: B.none, hint: B.noneHint }];
  const semantic = await semanticStatus();
  const configuration: StatusRow[] = [
    { name: t.aboutPage.file, value: library.config.file },
    library.config.bundle
      ? { name: S.seed, value: library.config.bundle, hint: "OKF_BUNDLE" }
      : { name: S.seed, value: library.config.seed ?? S.notSet, hint: "OKF_LIBRARY" },
    ...(await instanceRows({ dataDirectory: dataDirectory(), fallbackUrl: FALLBACK_URL, t })),
  ];
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{S.title}</h1>
      <p className="okf-muted">{S.text}</p>
      <h2 className="mt-10 text-xl font-medium">{S.reading}</h2>
      <StatusRows rows={reading} />
      {library.errors.length > 0 && (
        <ul className="mt-4 text-sm" lang="en">
          {library.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      <ReadNowButton action={readSourcesNow} t={t} />
      <h2 id="backup" className="mt-10 scroll-mt-32 text-xl font-medium">
        {B.title}
      </h2>
      <StatusRows rows={backupRows} />
      <h2 id="semantic" className="mt-10 scroll-mt-32 text-xl font-medium">
        {t.semanticStatus.title}
      </h2>
      <p className="okf-muted mt-2">{t.semanticStatus.text}</p>
      <div data-semantic-state={semantic?.state ?? "off"}>
        <StatusRows rows={semanticRows(semantic, t)} />
      </div>
      <h2 className="mt-10 text-xl font-medium">{S.sources}</h2>
      <p className="mt-2">
        <a href={SOURCES_PATH} className="okf-link">
          {t.sourceSettings.settings}
        </a>
      </p>
      <div className="mt-4">
        <SourceList
          results={library.results}
          locale={locale}
          tokenSet={(s) => tokenFromEnvironment(s) !== null}
          t={t}
        />
      </div>
      <h2 className="mt-10 text-xl font-medium">{S.findings}</h2>
      <div className="mt-4">
        <p className="okf-muted">{t.aboutPage.findingsText}</p>
        <div className="mt-4 overflow-x-auto">
          <FindingSummary rows={rows} t={t} />
        </div>
        {ofSources.length > 0 && (
          <div className="mt-8" data-findings="sources">
            <FindingsByBundle findings={ofSources} t={t} />
          </div>
        )}
      </div>
      <h2 id="visits" className="mt-10 scroll-mt-32 text-xl font-medium">
        {t.visits.title}
      </h2>
      <p className="okf-muted mt-2">{t.visits.text}</p>
      <div className="mt-4 overflow-x-auto">
        <VisitTable
          {...visitSummary(dataDirectory(), VISIT_DAYS)}
          sumDays={VISIT_DAYS.sumDays}
          locale={locale}
          t={t}
        />
      </div>
      <h2 className="mt-10 text-xl font-medium">{S.configuration}</h2>
      <StatusRows rows={configuration} />
      <h2 className="mt-10 text-xl font-medium">{S.version}</h2>
      <StatusRows rows={buildRows({ releases: RELEASES, locale, t })} />
    </section>
  );
}
