import type { SourceBundle, SourceResult } from "@okfmono/okf-sources/load";
import { type Source, isStored, layoutOf, placeOf } from "@okfmono/okf-sources/source";
import { type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { formatInstant } from "./time";

/**
 * The sources of an application and what was read from each: kind, where it
 * lies, the layout, ref and path of a repository, the token variable (its
 * name, and whether it is set, never its value), the fetched state, the
 * bundles, for a web service each with its version, the program that
 * produced them, and the last error. The error comes from Git, the network
 * or the file system and stays English.
 */

type Row = { key: string; name: string; value: string; english?: boolean };

/** The name of a bundle, with its own version and the time of its last change when it has them. */
function bundleText(b: SourceBundle, t: OkfLabels, locale: Locale): string {
  const notes = [
    b.version?.slice(0, 12),
    b.changedAt && format(t.sources.changedAt, { at: formatInstant(b.changedAt, locale) }),
  ].filter(Boolean);
  return notes.length > 0 ? `${b.name} (${notes.join(", ")})` : b.name;
}

function rowsOf(
  r: SourceResult,
  t: OkfLabels,
  locale: Locale,
  tokenSet: (source: Source) => boolean,
): Row[] {
  const s = r.source;
  const L = t.sources;
  const rows: Row[] = [];
  const place = placeOf(s);
  const where = { directory: L.directory, file: L.file, url: L.address }[place.field];
  rows.push({ key: "where", name: where, value: place.value });
  rows.push({ key: "holds", name: L.holds, value: L.layout[layoutOf(s)] });
  if (s.kind === "git") {
    rows.push({ key: "ref", name: L.ref, value: s.ref ?? L.defaultRef });
    rows.push({ key: "path", name: L.path, value: s.path ?? L.rootPath });
  }
  if (s.kind === "git" || s.kind === "service") {
    rows.push({
      key: "token",
      name: L.token,
      value: s.tokenVariable
        ? format(tokenSet(s) ? L.tokenSet : L.tokenNotSet, { variable: s.tokenVariable })
        : L.noToken,
    });
  }
  if (r.producer) rows.push({ key: "producer", name: L.producer, value: r.producer });
  if (isStored(s)) {
    // The version of a web service is made of those of its bundles, which stand below.
    if (s.kind !== "service") {
      rows.push({
        key: "version",
        name: s.kind === "git" ? L.commit : L.content,
        value: r.version ? r.version.slice(0, 12) : L.notFetched,
      });
    }
    rows.push({
      key: "fetched",
      name: L.fetchedAt,
      value: r.fetchedAt ? formatInstant(r.fetchedAt, locale) : L.notFetched,
    });
  }
  rows.push({
    key: "bundles",
    name: L.bundles,
    value:
      r.bundles.length > 0
        ? r.bundles.map((b) => bundleText(b, t, locale)).join(", ")
        : L.noBundles,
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
  /** Whether the token variable of a source is set; the value is never shown. */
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
