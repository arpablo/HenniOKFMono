import type { SourceResult } from "@okfmono/okf-sources/load";
import { type Source, layoutOf } from "@okfmono/okf-sources/source";
import { type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { formatInstant } from "./time";

/**
 * The sources of an application and what was read from each: kind, where it
 * lies, the layout, ref and path of a repository, the token variable (its
 * name, and whether it is set, never its value), the fetched state, the
 * bundles and the last error. The error comes from Git or the file system
 * and stays English.
 */

type Row = { key: string; name: string; value: string; english?: boolean };

function rowsOf(
  r: SourceResult,
  t: OkfLabels,
  locale: Locale,
  tokenSet: (source: Source) => boolean,
): Row[] {
  const s = r.source;
  const L = t.sources;
  const rows: Row[] = [];
  if (s.kind === "directory")
    rows.push({ key: "where", name: L.directory, value: s.directory });
  if (s.kind === "zip") rows.push({ key: "where", name: L.file, value: s.file });
  if (s.kind === "git") rows.push({ key: "where", name: L.address, value: s.url });
  rows.push({ key: "holds", name: L.holds, value: L.layout[layoutOf(s)] });
  if (s.kind === "git") {
    rows.push({ key: "ref", name: L.ref, value: s.ref ?? L.defaultRef });
    rows.push({ key: "path", name: L.path, value: s.path ?? L.rootPath });
    rows.push({
      key: "token",
      name: L.token,
      value: s.tokenVariable
        ? format(tokenSet(s) ? L.tokenSet : L.tokenNotSet, { variable: s.tokenVariable })
        : L.noToken,
    });
  }
  if (s.kind !== "directory") {
    rows.push({
      key: "version",
      name: s.kind === "git" ? L.commit : L.content,
      value: r.version ? r.version.slice(0, 12) : L.notFetched,
    });
    rows.push({
      key: "fetched",
      name: L.fetchedAt,
      value: r.fetchedAt ? formatInstant(r.fetchedAt, locale) : L.notFetched,
    });
  }
  rows.push({
    key: "bundles",
    name: L.bundles,
    value: r.bundles.length > 0 ? r.bundles.map((b) => b.name).join(", ") : L.noBundles,
  });
  rows.push({
    key: "error",
    name: L.lastError,
    value: r.error ?? L.noError,
    english: r.error !== null,
  });
  return rows;
}

export function SourceList({
  results,
  locale,
  tokenSet = () => false,
  t,
}: {
  results: SourceResult[];
  locale: Locale;
  /** Whether the token variable of a Git source is set; the value is never shown. */
  tokenSet?: (source: Source) => boolean;
  t: OkfLabels;
}) {
  if (results.length === 0) return null;
  return (
    <div className="okf-sources-list">
      {results.map((r) => (
        <section
          key={r.source.id}
          className="okf-source-state"
          data-kind={r.source.kind}
          data-failed={r.error ? "true" : undefined}
        >
          <h3 className="okf-source-state__title">
            {format(t.sources.heading, {
              kind: t.sources.kind[r.source.kind],
              id: r.source.id,
            })}
          </h3>
          <dl className="okf-source-state__rows">
            {rowsOf(r, t, locale, tokenSet).map((row) => (
              <div key={row.key} data-row={row.key}>
                <dt>{row.name}</dt>
                <dd lang={row.english ? "en" : undefined}>{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
