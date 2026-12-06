import type { Metadata } from "next";
import { pageRequires } from "@okfmono/okf-next/session";
import { STATUS_PATH } from "@okfmono/okf-next/paths";
import { buildRows, instanceRows } from "@okfmono/okf-next/status";
import { fill } from "@okfmono/okf-react/fill";
import { FindingGroups } from "@okfmono/okf-react/findings";
import { format } from "@okfmono/okf-react/i18n";
import { SourceList } from "@okfmono/okf-react/sources";
import { ReadNowButton, type StatusRow, StatusRows } from "@okfmono/okf-react/status";
import { Instant } from "@okfmono/okf-react/time";
import { NotConfiguredNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { REFRESH_MS } from "../../lib/bundle";
import { dataDirectory } from "../../lib/config";
import { FALLBACK_URL, ensureInstance } from "../../lib/instance";
import { loadBundle } from "../../lib/load";
import { readSourcesNow } from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.status.title };
}

/**
 * The state of the instance for the admin: the last reading with "Read
 * now", the source, the findings, the configuration and the build. Unlike
 * the page about the bundle it shows the paths on the server.
 */
export default async function StatusPage() {
  await ensureInstance();
  await pageRequires("status", STATUS_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const { current } = loaded;
  const S = t.status;
  const run = current.run;
  const reading: StatusRow[] = [
    {
      name: S.lastRead,
      value: run ? <Instant iso={run.at} locale={locale} /> : S.never,
    },
  ];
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
  if (current.builtAt) {
    reading.push({ name: S.builtAt, value: <Instant iso={current.builtAt} locale={locale} /> });
  }
  const b = current.bundle;
  reading.push(
    {
      name: S.contents,
      value: format(S.contentsValue, {
        bundles: b ? 1 : 0,
        pages: b ? b.concepts + b.otherPages : 0,
        findings: current.findings.length,
      }),
    },
    {
      name: S.interval,
      value: format(S.intervalValue, { n: REFRESH_MS / 1000 }),
    },
  );
  const configuration: StatusRow[] = [
    { name: t.aboutPage.source, value: current.config.bundle, hint: "OKF_BUNDLE" },
    ...(await instanceRows({ dataDirectory: dataDirectory(), fallbackUrl: FALLBACK_URL, t })),
  ];
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{S.title}</h1>
      <p className="okf-muted">{S.text}</p>
      <h2 className="mt-10 text-xl font-medium">{S.reading}</h2>
      <StatusRows rows={reading} />
      <ReadNowButton action={readSourcesNow} t={t} />
      <h2 className="mt-10 text-xl font-medium">{S.sources}</h2>
      <div className="mt-4">
        {current.result && <SourceList results={[current.result]} locale={locale} t={t} />}
      </div>
      <h2 className="mt-10 text-xl font-medium">{S.findings}</h2>
      <div className="mt-4">
        <FindingGroups findings={current.findings} t={t} />
      </div>
      <h2 className="mt-10 text-xl font-medium">{S.configuration}</h2>
      <StatusRows rows={configuration} />
      <h2 className="mt-10 text-xl font-medium">{S.version}</h2>
      <StatusRows rows={buildRows({ version: "0.1.0", locale, t })} />
    </section>
  );
}
