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
import type { OkfLabels } from "./labels-en";
import { CompactMarkers } from "./markers";

/**
 * The parts of a search page: the count, the filter by bundle, the facets as
 * fields of a form, the hits with excerpt and markers, and the paging. The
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

/** How many hits, and which of them this page shows. */
export function ResultCount({
  q,
  total,
  from,
  to,
  t,
}: {
  q: string;
  total: number;
  /** The number of the first hit shown, from 1. */
  from: number;
  /** The number of the last hit shown. */
  to: number;
  t: OkfLabels;
}) {
  const text =
    total === 0
      ? format(t.search.none, { q })
      : from > 1 || to < total
        ? format(t.search.countRange, { n: total, from, to })
        : format(total === 1 ? t.search.countOne : t.search.count, { n: total });
  return (
    <p className="okf-result-count" aria-live="polite">
      {text}
    </p>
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
 * the application's search form. The values of type are those among the
 * hits; a chosen one stays even without hits.
 */
export function SearchFacets({
  result,
  filter,
  t,
}: {
  result: Pick<SearchResult, "facets"> | null;
  filter: SearchFilter;
  t: OkfLabels;
}) {
  const S = t.search;
  const types = (result?.facets.type ?? []).map((c) => ({ ...c, title: c.value }));
  if (filter.type && !types.some((o) => o.value === filter.type)) {
    types.push({ value: filter.type, title: filter.type, count: 0 });
  }
  types.sort((a, b) => a.title.localeCompare(b.title));
  return (
    <fieldset className="okf-facets">
      <legend className="okf-facets__legend">{S.filters}</legend>
      <div className="okf-facets__fields">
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
    </fieldset>
  );
}

function kindText(hit: Hit, t: OkfLabels): string {
  if (hit.type) return hit.type;
  return hit.kind === "index" || hit.kind === "log" || hit.kind === "other"
    ? t.reading.kind[hit.kind]
    : hit.kind;
}

/** The hits: title as link, bundle and place in the outline, type, markers, excerpt. */
export function SearchHits({ hits, t }: { hits: Hit[]; t: OkfLabels }) {
  if (hits.length === 0) return null;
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
            <Link href={h.href}>{h.title}</Link>
          </h2>
          <p className="okf-hit__place">
            {h.bundleTitle}
            {h.location.map((name, i) => (
              <Fragment key={i}>
                <span aria-hidden> › </span>
                {name}
              </Fragment>
            ))}
            {" · "}
            {kindText(h, t)}
          </p>
          <CompactMarkers markers={h.markers} t={t} />
          <Excerpt segments={h.excerpt} />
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
