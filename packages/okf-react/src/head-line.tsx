import { type Locale, format, languageName } from "./i18n";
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
 * concept the note of its kind. Shared by `/read` and `/docs`. With
 * `tagHref` every keyword links to the pages of its tag, with `typeHref`
 * the type to the concepts of that type.
 */
export function HeadLine({
  page,
  lookup,
  locale,
  language,
  tagHref,
  typeHref,
  t,
}: {
  page: HeadLinePage;
  lookup: Lookup;
  locale: Locale;
  language?: string | null;
  /** The address of the pages of a tag; without it the keywords are text. */
  tagHref?: (tag: string) => string;
  /** The address of the concepts of a type; without it the type is text. */
  typeHref?: (type: string) => string;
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
  if (page.type) {
    rows.push([
      t.reading.type,
      typeHref ? (
        <a
          key="y"
          href={typeHref(page.type)}
          aria-label={format(t.tags.typeLink, { type: page.type })}
        >
          {page.type}
        </a>
      ) : (
        page.type
      ),
    ]);
  }
  if (language) {
    rows.push([t.concept.language, languageName(language, locale)]);
  }
  if (page.resource) {
    rows.push([
      t.reading.resource,
      <PathFieldView key="r" field={page.resource} lookup={lookup} t={t} />,
    ]);
  }
  if (page.lastChanged) {
    rows.push([
      t.reading.lastChanged,
      <Instant key="l" iso={page.lastChanged} raw={page.lastChangedRaw} locale={locale} />,
    ]);
  }
  if (page.tags.length > 0) {
    rows.push([
      t.reading.tags,
      <ul key="t" className="okf-tags">
        {page.tags.map((tag) => (
          <li key={tag}>
            {tagHref ? (
              <a href={tagHref(tag)} aria-label={format(t.tags.link, { tag })}>
                {tag}
              </a>
            ) : (
              tag
            )}
          </li>
        ))}
      </ul>,
    ]);
  }
  if (rows.length === 0) return null;
  return (
    <dl className="okf-head">
      {rows.map(([name, value]) => (
        <div key={name} className="okf-head__item">
          <dt>{name}</dt>
          <dd className="okf-head__value">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
