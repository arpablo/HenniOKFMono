import { type PageRow, conceptFields, getPage, openIndex, pageByRoute, pageRow } from "./read";
import { pageHrefOf } from "./config";
import { SEARCH_SEPARATOR } from "./schema";
import type { EffectiveStatus } from "@okfmono/okf/metadata";
import { TRUST_TIERS, type TrustTier, followReplacement, pageTrust } from "@okfmono/okf/trust";
import { isSlug } from "@okfmono/okf/slug";

/**
 * The full-text search over the bundles with the facets of
 * trust and lifecycle. FTS5
 * with `unicode61 remove_diacritics 2`, every term as a prefix, ranked by
 * bm25; the excerpt as text segments with the match marked instead of HTML.
 *
 * Tier and staleness are computed at query time from the stored instants and
 * `now`; they are never stored.
 */

/** Plain text and whether it is the match. */
export type Segment = { text: string; mark?: boolean };

/** Below two characters nothing is searched; above 200 neither. */
export const MIN_LENGTH = 2;
export const MAX_LENGTH = 200;
/** Results per page of `/search`. */
export const PAGE_SIZE = 20;
/** Results of `/api/search` at most. */
export const API_LIMIT = 50;
/** Suggestions in the header at most. */
export const SUGGESTIONS = 8;

/** Control characters around the match; the caller turns them into marks. */
export const OPEN = "\u0002";
export const CLOSE = "\u0003";

export const STATUS_VALUES = ["stable", "draft", "deprecated", "unknown"] as const;
export const STALE_VALUES = ["yes", "no", "malformed"] as const;
export type StaleValue = (typeof STALE_VALUES)[number];

/** Weights per column: bundle and page_id (not indexed), title, location, tags, text. */
const WEIGHTS = "0, 0, 10, 5, 5, 1";
/** The column `text`, from which the excerpt comes. */
const TEXT_COLUMN = 5;

/**
 * Every term as a prefix in quotation marks; the syntax of FTS5 in the query
 * has no effect. Null when the query is too short or too long.
 */
export function ftsQuery(q: string, columns?: string): string | null {
  const trimmed = q.trim();
  if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) return null;
  const terms = trimmed
    .split(/\s+/)
    .map((t) => t.replace(/"/g, ""))
    .filter(Boolean);
  if (terms.length === 0) return null;
  const part = terms.map((t) => `"${t}"*`).join(" ");
  return columns ? `{${columns}} : (${part})` : part;
}

/** Splits the bracketed string of `snippet()` into text segments. */
export function segments(raw: string): Segment[] {
  const result: Segment[] = [];
  const pattern = new RegExp(`${OPEN}([^${CLOSE}]*)${CLOSE}`, "g");
  let last = 0;
  for (const m of raw.matchAll(pattern)) {
    if (m.index > last) result.push({ text: raw.slice(last, m.index) });
    result.push({ text: m[1], mark: true });
    last = m.index + m[0].length;
  }
  if (last < raw.length) result.push({ text: raw.slice(last) });
  return result;
}

/**
 * The compact markers of a page in a list: the tier only where the bundle uses trust fields, as on the page.
 */
export type Markers = {
  tier: TrustTier | null;
  draft: boolean;
  deprecated: boolean;
  /** The raw value of an unknown status, else null. */
  status: string | null;
  stale: "stale" | "malformed" | null;
};

export const NO_MARKERS: Markers = {
  tier: null,
  draft: false,
  deprecated: false,
  status: null,
  stale: null,
};

/** The facts of a concept the facets and markers need, computed for `now`. */
export type PageFacts = {
  tier: TrustTier;
  status: EffectiveStatus;
  stale: StaleValue;
  markers: Markers;
};

/** Tier, status and staleness of a concept now; null for other kinds. */
export function pageFacts(page: PageRow, usesTrust: boolean, now: Date): PageFacts | null {
  if (page.kind !== "concept") return null;
  const { trust, staleness, lifecycle } = pageTrust(conceptFields(page), now);
  const stale: StaleValue =
    staleness.state === "stale" ? "yes" : staleness.state === "malformed" ? "malformed" : "no";
  return {
    tier: trust.tier,
    status: lifecycle.effective,
    stale,
    markers: {
      tier: usesTrust ? trust.tier : null,
      draft: lifecycle.display === "draft",
      deprecated: lifecycle.display === "deprecated",
      status: lifecycle.display === "status" ? (lifecycle.raw ?? "") : null,
      stale: stale === "yes" ? "stale" : stale === "malformed" ? "malformed" : null,
    },
  };
}

/** The markers of a page, or none for a page that is not a concept. */
export function markersOf(page: PageRow, usesTrust: boolean, now: Date): Markers {
  return pageFacts(page, usesTrust, now)?.markers ?? NO_MARKERS;
}

/**
 * The end of the `superseded_by` chain of a deprecated page: the first page that is not deprecated, at most 10
 * steps, also into another bundle through `okf-bundle:`. Null for a loop, a
 * chain without an end or a target that is not a concept.
 */
export function replacementOf(page: PageRow): PageRow | null {
  const key = (p: PageRow) => `${p.bundle}\u0001${p.pageId}`;
  const known = new Map<string, PageRow>([[key(page), page]]);
  const direct = (p: PageRow): PageRow | null => {
    if (p.supersededPage) return getPage(p.bundle, p.supersededPage);
    const link = p.superseded?.bundleLink;
    if (link && isSlug(link.bundle)) {
      return pageByRoute(link.bundle, link.path.replace(/\.md$/i, ""));
    }
    return null;
  };
  const end = followReplacement(key(page), (k) => {
    const p = known.get(k);
    if (!p || p.kind !== "concept") return null;
    const r = direct(p);
    if (r) known.set(key(r), r);
    return {
      replacement: r && r.kind === "concept" ? key(r) : null,
      deprecated: p.statusEffective === "deprecated",
    };
  });
  return end ? (known.get(end) ?? null) : null;
}

export type SearchFilter = {
  /** One bundle by its slug. */
  bundle?: string | null;
  /** A set of slugs, such as those of a folder and its subfolders. */
  bundles?: ReadonlySet<string> | null;
  type?: string | null;
  status?: (typeof STATUS_VALUES)[number] | null;
  tier?: TrustTier | null;
  stale?: StaleValue | null;
  /** "Current only": no deprecated or unknown status; a replacement in place of a deprecated hit. */
  current?: boolean;
};

/** Whether a facet of type, status, tier or staleness is set; then other kinds drop out. */
export function hasFacet(f: SearchFilter): boolean {
  return Boolean(f.type || f.status || f.tier || f.stale);
}

/** Where a hit stands. */
export type Hit = {
  bundle: string;
  bundleTitle: string;
  pageId: string;
  title: string;
  href: string;
  kind: PageRow["kind"];
  /** Only for a concept. */
  type: string | null;
  /** The names of the outline above the page, from the root. */
  location: string[];
  excerpt: Segment[];
  markers: Markers;
  /** When "Current only" put this page in place of a deprecated hit: that hit's title. */
  replacementFor: string | null;
  /**
   * The other files that are the same information object and match too: one hit per object.
   */
  variants: Array<{ href: string; route: string }>;
};

export type FacetCount = { value: string; title: string; count: number };

export type SearchResult = {
  hits: Hit[];
  /** Every hit after all filters, before paging. */
  total: number;
  /** Per bundle the number of pages the query finds there, before the bundle filter. */
  bundles: FacetCount[];
  /** The values of the facets among the hits after bundle, folder and "Current only". */
  facets: {
    type: FacetCount[];
    status: FacetCount[];
    tier: FacetCount[];
    stale: FacetCount[];
  };
};

type Row = Record<string, unknown> & {
  bundle_title: string;
  uses_trust: number;
  location_names: string;
  excerpt: string;
};

type Candidate = {
  page: PageRow;
  bundleTitle: string;
  usesTrust: boolean;
  location: string[];
  excerpt: Segment[];
  facts: PageFacts | null;
  replacementFor: string | null;
  /** The other files of the same information object that match too. */
  variants: PageRow[];
};

const EMPTY: SearchResult = {
  hits: [],
  total: 0,
  bundles: [],
  facets: { type: [], status: [], tier: [], stale: [] },
};

function count(list: Candidate[], value: (c: Candidate) => string | null): FacetCount[] {
  const counts = new Map<string, number>();
  for (const c of list) {
    const v = value(c);
    if (v !== null) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts]
    .map(([v, n]) => ({ value: v, title: v, count: n }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

/**
 * Searches. Without an index null instead of an empty list: not being able to
 * search is something else than finding nothing. A query FTS5 does not
 * understand finds nothing instead of failing.
 */
export function search(
  q: string,
  filter: SearchFilter = {},
  limit = API_LIMIT,
  offset = 0,
  now: Date = new Date(),
): SearchResult | null {
  const db = openIndex();
  if (!db) return null;
  const query = ftsQuery(q);
  if (!query) return EMPTY;
  let rows: Row[];
  try {
    rows = db
      .prepare(
        `SELECT p.*, b.title AS bundle_title, b.uses_trust, s.location AS location_names,
                snippet(search, ${TEXT_COLUMN}, '${OPEN}', '${CLOSE}', '…', 24) AS excerpt
         FROM search s
         JOIN page p ON p.bundle = s.bundle AND p.page_id = s.page_id
         JOIN bundle b ON b.slug = s.bundle
         WHERE search MATCH ?
         ORDER BY bm25(search, ${WEIGHTS}), b.title COLLATE NOCASE, p.title COLLATE NOCASE`,
      )
      .all(query) as Row[];
  } catch {
    return EMPTY;
  }
  if (filter.bundles) rows = rows.filter((r) => filter.bundles!.has(r.bundle as string));

  let list: Candidate[] = rows.map((r) => {
    const page = pageRow(r)!;
    const usesTrust = r.uses_trust === 1;
    return {
      page,
      bundleTitle: r.bundle_title,
      usesTrust,
      // The last name is the page itself; the location is the nodes above it.
      location: r.location_names.split(SEARCH_SEPARATOR).slice(0, -1),
      excerpt: segments(r.excerpt),
      facts: pageFacts(page, usesTrust, now),
      replacementFor: null,
      variants: [],
    };
  });

  // One hit per information object: files of one bundle that carry the
  // same identifier stand under the first of them.
  const first = new Map<string, Candidate>();
  list = list.filter((c) => {
    const id = c.page.frontMatter?.["x-henni-id"];
    if (typeof id !== "string" || id === "") return true;
    const key = `${c.page.bundle}\u0001${id}`;
    const head = first.get(key);
    if (!head) {
      first.set(key, c);
      return true;
    }
    head.variants.push(c.page);
    return false;
  });

  const perBundle = new Map<string, FacetCount>();
  for (const c of list) {
    const f = perBundle.get(c.page.bundle) ?? {
      value: c.page.bundle,
      title: c.bundleTitle,
      count: 0,
    };
    f.count++;
    perBundle.set(c.page.bundle, f);
  }
  const bundles = [...perBundle.values()].sort(
    (a, b) => b.count - a.count || a.title.localeCompare(b.title),
  );

  const chosen = filter.bundle ?? null;
  if (chosen && !isSlug(chosen)) return { ...EMPTY, bundles };
  if (chosen) list = list.filter((c) => c.page.bundle === chosen);

  if (filter.current) list = currentOnly(list, now);

  const facets = {
    type: count(list, (c) => (c.facts ? c.page.type : null)),
    status: count(list, (c) => c.facts?.status ?? null),
    tier: count(list, (c) => c.facts?.tier ?? null),
    stale: count(list, (c) => c.facts?.stale ?? null),
  };

  if (hasFacet(filter)) {
    list = list.filter(
      (c) =>
        c.facts !== null &&
        (!filter.type || c.page.type === filter.type) &&
        (!filter.status || c.facts.status === filter.status) &&
        (!filter.tier || c.facts.tier === filter.tier) &&
        (!filter.stale || c.facts.stale === filter.stale),
    );
  }

  const hits = list.slice(offset, offset + limit).map((c): Hit => ({
    bundle: c.page.bundle,
    bundleTitle: c.bundleTitle,
    pageId: c.page.pageId,
    title: c.page.title,
    href: pageHrefOf(c.page.bundle, c.page.route),
    kind: c.page.kind,
    type: c.page.kind === "concept" ? c.page.type : null,
    location: c.location,
    excerpt: c.excerpt,
    markers: c.facts?.markers ?? NO_MARKERS,
    replacementFor: c.replacementFor,
    variants: c.variants.map((v) => ({ href: pageHrefOf(v.bundle, v.route), route: v.route })),
  }));
  return { hits, total: list.length, bundles, facets };
}

/**
 * "Current only": leaves out deprecated pages and pages
 * with an unknown status and puts the end of the `superseded_by` chain in
 * place of a deprecated hit, once per result list. `draft` counts as current.
 */
function currentOnly(list: Candidate[], now: Date): Candidate[] {
  const key = (p: PageRow) => `${p.bundle}\u0001${p.pageId}`;
  const present = new Set(list.map((c) => key(c.page)));
  const out: Candidate[] = [];
  for (const c of list) {
    const status = c.facts?.status;
    if (status === "unknown") continue;
    if (status !== "deprecated") {
      out.push(c);
      continue;
    }
    const r = replacementOf(c.page);
    if (!r || present.has(key(r))) continue;
    present.add(key(r));
    const usesTrust = r.bundle === c.page.bundle ? c.usesTrust : bundleUsesTrust(r.bundle);
    out.push({
      page: r,
      bundleTitle: r.bundle === c.page.bundle ? c.bundleTitle : bundleTitle(r.bundle),
      usesTrust,
      location: locationOf(r),
      excerpt: startOfText(r),
      facts: pageFacts(r, usesTrust, now),
      replacementFor: c.page.title,
      variants: [],
    });
  }
  return out;
}

function bundleRow(slug: string): { title: string; uses_trust: number } | undefined {
  return openIndex()
    ?.prepare("SELECT title, uses_trust FROM bundle WHERE slug = ?")
    .get(slug) as { title: string; uses_trust: number } | undefined;
}

const bundleTitle = (slug: string) => bundleRow(slug)?.title ?? slug;
const bundleUsesTrust = (slug: string) => bundleRow(slug)?.uses_trust === 1;

/** The names of the outline above a page, from its search document. */
export function locationOf(page: Pick<PageRow, "bundle" | "pageId">): string[] {
  const row = openIndex()
    ?.prepare("SELECT location FROM search WHERE bundle = ? AND page_id = ?")
    .get(page.bundle, page.pageId) as { location: string } | undefined;
  return row ? row.location.split(SEARCH_SEPARATOR).slice(0, -1) : [];
}

/** The start of the text of a page, without marking: the excerpt of a replacement. */
function startOfText(page: Pick<PageRow, "bundle" | "pageId">): Segment[] {
  const row = openIndex()
    ?.prepare("SELECT text FROM search WHERE bundle = ? AND page_id = ?")
    .get(page.bundle, page.pageId) as { text: string } | undefined;
  if (!row?.text) return [];
  const words = row.text.split(/\s+/);
  return [{ text: words.slice(0, 24).join(" ") + (words.length > 24 ? " …" : "") }];
}

export type Suggestion = { title: string; href: string; context: string };

/** Suggestions while typing: titles that begin with the terms. */
export function suggestions(q: string, limit = SUGGESTIONS): Suggestion[] | null {
  const db = openIndex();
  if (!db) return null;
  const query = ftsQuery(q, "title");
  if (!query) return [];
  try {
    const rows = db
      .prepare(
        `SELECT s.bundle, p.route, s.title, b.title AS bundle_title
         FROM search s
         JOIN page p ON p.bundle = s.bundle AND p.page_id = s.page_id
         JOIN bundle b ON b.slug = s.bundle
         WHERE search MATCH ?
         ORDER BY bm25(search, ${WEIGHTS}), b.title COLLATE NOCASE, s.title COLLATE NOCASE
         LIMIT ?`,
      )
      .all(query, limit) as Array<{
      bundle: string;
      route: string;
      title: string;
      bundle_title: string;
    }>;
    return rows.map((r) => ({
      title: r.title,
      href: pageHrefOf(r.bundle, r.route),
      context: r.bundle_title,
    }));
  } catch {
    return [];
  }
}

/** Reads the facets of an address or a form; an unknown value counts as not set. */
export function readFilter(params: {
  get(name: string): string | null;
}): Omit<SearchFilter, "bundles"> {
  const one = <T extends string>(name: string, allowed?: readonly T[]): T | null => {
    const v = params.get(name)?.trim();
    if (!v) return null;
    return allowed && !allowed.includes(v as T) ? null : (v as T);
  };
  return {
    bundle: one("bundle"),
    type: one("type"),
    status: one("status", STATUS_VALUES),
    tier: one("tier", TRUST_TIERS),
    stale: one("stale", STALE_VALUES),
    current: params.get("current") === "1",
  };
}
