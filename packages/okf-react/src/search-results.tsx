import Link from "next/link";
import { Fragment } from "react";
import { TRUST_TIERS } from "@okfmono/okf/trust";
import {
  type FacetCount,
  type Hit,
  STALE_VALUES,
  STATUS_VALUES,
  type SearchFilter,
  type SearchResult,
  type Segment,
} from "@okfmono/okf-index/search";
import { format } from "./i18n";
import { CloseIcon } from "./icons";
import type { OkfLabels } from "./labels-en";
import { CompactMarkers } from "./markers";

/**
 * The parts of a search page: the count with where it looked, the filter by
 * bundle, the facets as fields of a form behind "Filter", the filters set as
 * chips, the ways to search more widely after no hit, the hits with excerpt
 * and markers, and the paging. The
 * state of a search stands in the address: the facets are fields of the
 * application's form with method GET (names as `readFilter()` of
 * `@okfmono/okf-index/search` reads them), the bundle filter and the paging
 * are links the application builds with `href`.
 */

/** The excerpt of a hit with the matches marked. */
export function Excerpt({ segments }: { segments: Segment[] }) {
  if (segments.length === 0) return null;
  return (
    <p className="okf-excerpt">
      {segments.map((s, i) =>
        s.mark ? <mark key={i}>{s.text}</mark> : <Fragment key={i}>{s.text}</Fragment>,
      )}
    </p>
  );
}

/** The text of a number of hits, "1 result" or "{n} results". */
export function countText(n: number, t: Pick<OkfLabels, "search">): string {
  return format(n === 1 ? t.search.countOne : t.search.count, { n });
}

/**
 * How many hits, which of them this page shows, and with `where` where the
 * search looked: "12 results in Machines and Lamp Manual".
 */
export function ResultCount({
  q,
  total,
  from,
  to,
  where,
  filtered = false,
  t,
}: {
  q: string;
  total: number;
  /** The number of the first hit shown, from 1. */
  from: number;
  /** The number of the last hit shown. */
  to: number;
  /** Where the search looked, as words; without it the count stands alone. */
  where?: string;
  /** Whether filters are set: no hit then says so. */
  filtered?: boolean;
  t: OkfLabels;
}) {
  const S = t.search;
  const range = from > 1 || to < total;
  const text =
    where === undefined
      ? total === 0
        ? format(S.none, { q })
        : range
          ? format(S.countRange, { n: total, from, to })
          : countText(total, t)
      : total === 0
        ? format(S.noneIn, { q, where })
        : range
          ? format(S.countRangeIn, { n: total, from, to, where })
          : format(total === 1 ? S.countOneIn : S.countIn, { n: total, where });
  return (
    <p
      id="search-results"
      tabIndex={-1}
      className="okf-result-count scroll-mt-24"
      aria-live="polite"
    >
      {text}
      {total === 0 && filtered && ` ${S.noneFiltered}`}
    </p>
  );
}

/** The names of the folders and bundles a search looks in, or "all bundles". */
export function scopeWords(names: string[], locale: string, t: Pick<OkfLabels, "search">) {
  if (names.length === 0) return t.search.everywhere;
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(names);
}

/** The names of the filter fields, as `readFilter()` of `@okfmono/okf-index/search` reads them. */
export const FILTER_FIELDS = [
  "language",
  "type",
  "status",
  "tier",
  "stale",
  "current",
] as const;
export type FilterField = (typeof FILTER_FIELDS)[number];

/** The filters that are set, each with its name and value in words. */
export function activeFilters(
  filter: SearchFilter,
  t: OkfLabels,
): Array<{ field: FilterField; text: string }> {
  const S = t.search;
  const out: Array<{ field: FilterField; text: string }> = [];
  if (filter.language)
    out.push({
      field: "language",
      text: `${S.language}: ${filter.language === "unknown" ? S.unknownLanguage : filter.language}`,
    });
  if (filter.type) out.push({ field: "type", text: `${S.type}: ${filter.type}` });
  if (filter.status) {
    out.push({ field: "status", text: `${S.status}: ${S.statusValues[filter.status]}` });
  }
  if (filter.tier) out.push({ field: "tier", text: `${S.tier}: ${t.trust.tier[filter.tier]}` });
  if (filter.stale) {
    out.push({ field: "stale", text: `${S.stale}: ${S.staleValues[filter.stale]}` });
  }
  if (filter.current) out.push({ field: "current", text: S.current });
  return out;
}

/**
 * The filters that are set, as chips: each a link to the same search
 * without it, and with more than one a link without any.
 */
export function ActiveFilters({
  filter,
  href,
  t,
}: {
  filter: SearchFilter;
  /** The address of the search without the named filters. */
  href: (remove: readonly FilterField[]) => string;
  t: OkfLabels;
}) {
  const active = activeFilters(filter, t);
  if (active.length === 0) return null;
  const S = t.search;
  return (
    <ul className="okf-active-filters" aria-label={S.active}>
      {active.map((a) => (
        <li key={a.field}>
          <Link
            href={href([a.field])}
            className="okf-active-filter"
            aria-label={format(S.removeFilter, { name: a.text })}
          >
            {a.text}
            <CloseIcon />
          </Link>
        </li>
      ))}
      {active.length > 1 && (
        <li>
          <Link href={href(FILTER_FIELDS)} className="okf-active-filters__clear">
            {S.clearFilters}
          </Link>
        </li>
      )}
    </ul>
  );
}

/**
 * What to try when a search found nothing: the same words in every bundle,
 * or without the filters, each with the number of its hits. Only a way
 * that finds something is offered.
 */
export function WiderSearch({
  ways,
  t,
}: {
  ways: Array<{ kind: "scope" | "filters"; href: string; total: number }>;
  t: OkfLabels;
}) {
  const found = ways.filter((w) => w.total > 0);
  if (found.length === 0) return null;
  const S = t.search;
  return (
    <nav aria-label={S.wider} className="okf-wider-search">
      {found.map((w) => (
        <Link key={w.kind} href={w.href} className="okf-wider-search__link">
          {format(w.kind === "scope" ? S.widenScope : S.dropFilters, {
            count: countText(w.total, t),
          })}
        </Link>
      ))}
    </nav>
  );
}

/** One link per bundle with the number of its hits, and "All". */
export function BundleFilter({
  result,
  active,
  href,
  t,
}: {
  result: Pick<SearchResult, "bundles">;
  /** The slug of the chosen bundle, or null. */
  active: string | null;
  /** The address of the search with this bundle chosen, or with none for null. */
  href: (bundle: string | null) => string;
  t: OkfLabels;
}) {
  if (result.bundles.length <= 1 && !active) return null;
  const chip = (key: string, title: string, n: number | null, to: string, on: boolean) => (
    <Link
      key={key}
      href={to}
      aria-current={on ? "true" : undefined}
      className={`okf-chip${on ? " okf-chip--active" : ""}`}
    >
      {title}
      {n !== null && <span className="okf-chip__count">{n}</span>}
    </Link>
  );
  return (
    <nav aria-label={t.search.byBundle} className="okf-bundle-filter">
      <span className="okf-bundle-filter__label">{t.search.bundle}</span>
      {chip("", t.search.all, null, href(null), !active)}
      {result.bundles.map((b) =>
        chip(b.value, b.title, b.count, href(b.value), active === b.value),
      )}
    </nav>
  );
}

function FacetSelect({
  name,
  label,
  any,
  value,
  options,
}: {
  name: string;
  label: string;
  any: string;
  value: string | null;
  options: Array<{ value: string; title: string; count: number }>;
}) {
  return (
    <label className="okf-facet">
      <span className="okf-facet__label">{label}</span>
      <select name={name} defaultValue={value ?? ""} className="okf-facet__select">
        <option value="">{any}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {`${o.title} (${o.count})`}
          </option>
        ))}
      </select>
    </label>
  );
}

const countOf = (counts: FacetCount[] | undefined, value: string) =>
  counts?.find((c) => c.value === value)?.count ?? 0;

/**
 * The facets type, status, trust and review and "Current only", as fields of
 * the application's search form, behind the button "Filter", which names
 * how many are set; "Apply" sends the form. The values of type are those
 * among the hits; a chosen one stays even without hits.
 */
export function SearchFacets({
  result,
  filter,
  open = false,
  applyAction,
  t,
}: {
  result: Pick<SearchResult, "facets"> | null;
  filter: SearchFilter;
  /** Whether the fields stand open at first. */
  open?: boolean;
  applyAction?: string;
  t: OkfLabels;
}) {
  const S = t.search;
  const types = (result?.facets.type ?? []).map((c) => ({ ...c, title: c.value }));
  if (filter.type && !types.some((o) => o.value === filter.type)) {
    types.push({ value: filter.type, title: filter.type, count: 0 });
  }
  types.sort((a, b) => a.title.localeCompare(b.title));
  const languages = (result?.facets.language ?? []).map(({ value, count }) => ({
    value,
    count,
    title: value === "unknown" ? S.unknownLanguage : value,
  }));
  if (filter.language && !languages.some((l) => l.value === filter.language))
    languages.push({
      value: filter.language,
      title: filter.language === "unknown" ? S.unknownLanguage : filter.language,
      count: 0,
    });
  const set = activeFilters(filter, t).length;
  return (
    <details className="okf-facets" open={open}>
      <summary className="okf-facets__button">
        {set > 0 ? format(S.filterButtonCount, { n: set }) : S.filterButton}
      </summary>
      <fieldset className="okf-facets__body">
        <legend className="sr-only">{S.filters}</legend>
        <p className="okf-facets__hint">{S.filterHint}</p>
        <div className="okf-facets__fields">
          {(filter.language || languages.some((l) => l.value !== "unknown")) && (
            <FacetSelect
              name="language"
              label={S.language}
              any={S.any}
              value={filter.language ?? null}
              options={languages}
            />
          )}
          <FacetSelect
            name="type"
            label={S.type}
            any={S.any}
            value={filter.type ?? null}
            options={types}
          />
          <FacetSelect
            name="status"
            label={S.status}
            any={S.any}
            value={filter.status ?? null}
            options={STATUS_VALUES.map((v) => ({
              value: v,
              title: S.statusValues[v],
              count: countOf(result?.facets.status, v),
            }))}
          />
          <FacetSelect
            name="tier"
            label={S.tier}
            any={S.any}
            value={filter.tier ?? null}
            options={TRUST_TIERS.map((v) => ({
              value: v,
              title: t.trust.tier[v],
              count: countOf(result?.facets.tier, v),
            }))}
          />
          <FacetSelect
            name="stale"
            label={S.stale}
            any={S.any}
            value={filter.stale ?? null}
            options={STALE_VALUES.map((v) => ({
              value: v,
              title: S.staleValues[v],
              count: countOf(result?.facets.stale, v),
            }))}
          />
        </div>
        <label className="okf-facets__current">
          <input type="checkbox" name="current" value="1" defaultChecked={filter.current} />
          {S.current}
        </label>
        <p className="okf-facets__hint">{S.currentHint}</p>
        <button type="submit" formAction={applyAction} className="okf-facets__apply">
          {S.apply}
        </button>
      </fieldset>
    </details>
  );
}

function kindText(hit: Hit, t: OkfLabels): string {
  if (hit.type) return hit.type;
  return hit.kind === "index" || hit.kind === "log" || hit.kind === "other"
    ? t.reading.kind[hit.kind]
    : hit.kind;
}

/** The address of a hit as a reader sees it in the address bar, without a query. */
function addressText(href: string): string {
  const path = href.split(/[?#]/)[0];
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}

/** What tells one hit from another with the same title: bundle and language. */
const hitKey = (h: Hit) => `${h.bundle}\n${h.language ?? ""}\n${h.title}`;

/**
 * The hits: the title as link, then one line with the language, the bundle
 * and the markers, the excerpt, and behind "Place and type" the place in
 * the outline, the type and the address of the page. Where two hits of a page
 * of results share title, bundle and language, that part stands open, since
 * only the address tells them apart.
 */
export function SearchHits({
  hits,
  t,
  shortTitles,
}: {
  hits: Hit[];
  t: OkfLabels;
  shortTitles?: ReadonlyMap<string, string | undefined>;
}) {
  if (hits.length === 0) return null;
  const seen = new Map<string, number>();
  for (const h of hits) seen.set(hitKey(h), (seen.get(hitKey(h)) ?? 0) + 1);
  return (
    <ul className="okf-hits" aria-label={t.search.results}>
      {hits.map((h) => (
        <li key={`${h.bundle}:${h.pageId}`} className="okf-hit" data-page={h.pageId}>
          {h.replacementFor && (
            <p className="okf-hit__replacement">
              {format(t.search.replacementFor, { title: h.replacementFor })}
            </p>
          )}
          <h2 className="okf-hit__title">
            <Link href={h.href}>
              {h.title}
              <span className="sr-only">
                {" "}
                · {h.bundleTitle}
                {h.language ? ` (${h.language})` : ""}
              </span>
            </Link>
          </h2>
          <p className="okf-hit__source">
            {h.language && <span className="okf-hit__language">{h.language}</span>}
            <span className="okf-hit__bundle">
              {shortTitles?.get(h.bundle) && <strong>{shortTitles.get(h.bundle)} · </strong>}
              {h.bundleTitle}
            </span>
            <CompactMarkers markers={h.markers} t={t} />
          </p>
          <Excerpt segments={h.excerpt} />
          <details className="okf-hit__more" open={(seen.get(hitKey(h)) ?? 0) > 1}>
            <summary>{t.search.hitDetails}</summary>
            <p className="okf-hit__place">
              {h.location.map((name, i) => (
                <Fragment key={i}>
                  {i > 0 && <span aria-hidden> › </span>}
                  {name}
                </Fragment>
              ))}
              {h.location.length > 0 && " · "}
              {kindText(h, t)}
              {" · "}
              <span className="okf-hit__path">{addressText(h.href)}</span>
            </p>
          </details>
        </li>
      ))}
    </ul>
  );
}

/** Previous and next page of the results, as links; nothing for a single page. */
export function Paging({
  page,
  pages,
  href,
  t,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
  t: Pick<OkfLabels, "search">;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={t.search.paging} className="okf-paging">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev">
          {t.search.previous}
        </Link>
      ) : (
        <span />
      )}
      <span className="okf-paging__position">{format(t.search.pageOf, { page, pages })}</span>
      {page < pages ? (
        <Link href={href(page + 1)} rel="next">
          {t.search.next}
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
