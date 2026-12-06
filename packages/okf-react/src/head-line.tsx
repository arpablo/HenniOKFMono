import type { Locale } from "./i18n";
import type { OkfLabels } from "./labels-en";
import type { PageKind } from "@okfmono/okf/bundle";
import type { PathField } from "@okfmono/okf/resolve";
import { type Lookup, PathFieldView } from "./path-field";
import { Instant } from "./time";

/** What the head line shows of a page, from the index or from a bundle read directly. */
export type HeadLinePage = {
  kind: PageKind;
  type: string | null;
  resource: PathField | null;
  tags: string[];
  /** ISO instant of "Last changed", or null. */
  lastChanged: string | null;
  lastChangedRaw: string | null;
};

/**
 * The head line of a page: type, resource,
 * keywords and "Last changed" for a concept; for a page that is not a
 * concept the note of its kind. Shared by `/read` and `/docs`.
 */
export function HeadLine({
  page,
  lookup,
  locale,
  t,
}: {
  page: HeadLinePage;
  lookup: Lookup;
  locale: Locale;
  t: OkfLabels;
}) {
  if (page.kind !== "concept") {
    return (
      <p className="okf-head okf-head--note mt-4 font-sans text-sm text-muted">
        {t.reading.kindNote[page.kind]}
      </p>
    );
  }
  const rows: Array<[string, React.ReactNode]> = [];
  if (page.type) rows.push([t.reading.type, page.type]);
  if (page.resource) {
    rows.push([
      t.reading.resource,
      <PathFieldView key="r" field={page.resource} lookup={lookup} t={t} />,
    ]);
  }
  if (page.tags.length > 0) {
    rows.push([
      t.reading.tags,
      <ul key="t" className="okf-tags inline">
        {page.tags.map((tag, i) => (
          <li key={tag} className="inline">
            {i > 0 && ", "}
            {tag}
          </li>
        ))}
      </ul>,
    ]);
  }
  if (page.lastChanged) {
    rows.push([
      t.reading.lastChanged,
      <Instant key="l" iso={page.lastChanged} raw={page.lastChangedRaw} locale={locale} />,
    ]);
  }
  if (rows.length === 0) return null;
  return (
    <dl className="okf-head mt-4 flex flex-wrap gap-x-5 gap-y-1 font-sans text-sm text-muted">
      {rows.map(([name, value]) => (
        <div key={name} className="flex gap-1.5">
          <dt>{name}:</dt>
          <dd className="break-words text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
