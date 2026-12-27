import type { Metadata } from "next";
import { pageRequires } from "@okfmono/okf-next/session";
import { type SourceView, SourceManager } from "@okfmono/okf-react/source-manager";
import {
  layoutOf,
  placeOf,
  tokenFromEnvironment,
  tokenVariableOf,
} from "@okfmono/okf-sources/source";
import type { Locale } from "@okfmono/okf-react/i18n";
import { ReadNowButton } from "@okfmono/okf-react/status";
import { formatInstant } from "@okfmono/okf-react/time";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { SOURCES_PATH } from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { storedSources } from "../../../lib/store";
import { readSourcesNow } from "../../account-actions";
import { deleteSourceAction, saveSourceAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.sourceSettings.title };
}

const fetchedText = (at: string | null | undefined, locale: Locale) =>
  at ? formatInstant(at, locale) : null;

/**
 * The sources of the library for the admin: Git sources and web services to
 * create, change and delete, each with what was read from it last; a directory or zip file only to delete. Of a token the page
 * knows only the name of the variable and whether it is set. "Read now"
 * reads the sources at once, so that a change takes effect.
 */
export default async function SourcesPage() {
  await ensureInstance();
  await pageRequires("sources", SOURCES_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  // The list as it stands in the data directory, also before the next reading.
  const stored = storedSources(loaded.library.config);
  const read = new Map(loaded.library.results.map((r) => [r.source.id, r]));
  const sources: SourceView[] = stored.sources.map((s) => ({
    id: s.id,
    kind: s.kind,
    where: placeOf(s).value,
    ref: s.kind === "git" ? (s.ref ?? "") : "",
    path: s.kind === "git" ? (s.path ?? "") : "",
    layout: layoutOf(s),
    tokenVariable: tokenVariableOf(s) ?? "",
    tokenSet: tokenVariableOf(s) ? tokenFromEnvironment(s) !== null : null,
    bundles: read.get(s.id)?.bundles.map((b) => b.name) ?? null,
    fetched: fetchedText(read.get(s.id)?.fetchedAt, locale),
    error: read.get(s.id)?.error ?? null,
  }));
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{t.sourceSettings.title}</h1>
      <p className="okf-muted">{t.sourceSettings.text}</p>
      <div className="mb-8">
        <ReadNowButton action={readSourcesNow} t={t} />
      </div>
      <SourceManager
        sources={sources}
        fileErrors={stored.errors}
        save={saveSourceAction}
        remove={deleteSourceAction}
        t={t}
      />
    </section>
  );
}
