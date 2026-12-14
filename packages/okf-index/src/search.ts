import { type PageRow, conceptFields, getPage, openIndex, pageRow } from "./read";
import { pageHrefOf } from "./config";
import { SEARCH_SEPARATOR } from "./schema";
import type { EffectiveStatus } from "@okfmono/okf/metadata";
import { TRUST_TIERS, type TrustTier, followReplacement, pageTrust } from "@okfmono/okf/trust";
import { isSlug } from "@okfmono/okf/slug";

/**
 * The full-text search over the bundles with the facets of
 * trust and lifecycle. FTS5
 * with `unicode61 remove_diacritics 2`, every word as a prefix, ranked by
 * bm25; the excerpt as text segments with the match marked instead of HTML.
 * A page must hold every word; a caller that takes questions lets the pages
 * with any of the words follow (`SearchOptions.anyWord`).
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
 * The terms of a query: a word, or the words between two quotation marks
 * as one phrase. A quotation mark without its partner is dropped.
 */
function termsOf(q: string): Array<{ text: string; phrase: boolean }> {
  const terms: Array<{ text: string; phrase: boolean }> = [];
  for (const m of q.matchAll(/"([^"]*)"|(\S+)/g)) {
    const quoted = m[1]?.trim().replace(/\s+/g, " ");
    if (quoted !== undefined && quoted.includes(" ")) {
      terms.push({ text: quoted, phrase: true });
      continue;
    }
    const word = (quoted ?? m[2]).replace(/"/g, "");
    if (word) terms.push({ text: word, phrase: false });
  }
  return terms;
}

/** A word as a prefix, a phrase as it stands. */
const ftsTerm = (t: { text: string; phrase: boolean }) =>
  t.phrase ? `"${t.text}"` : `"${t.text}"*`;

function trimmed(q: string): string | null {
  const t = q.trim();
  return t.length < MIN_LENGTH || t.length > MAX_LENGTH ? null : t;
}

/**
 * Every word as a prefix in quotation marks, and words quoted together as a
 * phrase; the rest of the syntax of FTS5 in the query has no effect. A page
 * must hold every term. Null when the query is too short or too long.
 */
export function ftsQuery(q: string, columns?: string): string | null {
  const text = trimmed(q);
  if (!text) return null;
  const terms = termsOf(text);
  if (terms.length === 0) return null;
  const part = terms.map(ftsTerm).join(" ");
  return columns ? `{${columns}} : (${part})` : part;
}

/**
 * Words that carry no meaning in a question, English and German. Only the
 * query for any word leaves them out.
 */
const STOP_WORDS = new Set(
  (
    "a about after all also am an and any are as at be been before but by can could did do " +
    "does each for from get had has have how i if in into is it its may me more most must " +
    "my no not of on one or our out shall should so some than that the their them then " +
    "there these they this those to up was we were what when where which while who why " +
    "will with without would you your " +
    "ab aber als am an auch auf aus bei beim bin bis da damit dann das dass dem den der " +
    "des die dies diese dieser dieses doch dort du durch ein eine einem einen einer eines " +
    "er es für hat habe haben hier ich ihr ihre im in ist ja kann kein keine können man " +
    "mein mit muss nach nicht noch nur ob oder ohne sein sich sie sind so soll sollen " +
    "über um und uns unter vom von vor wann warum was wenn wer werden wie wieso wir wird " +
    "wo zu zum zur"
  ).split(" "),
);

/** A word as the stop words hold it: lower case, without signs at its ends. */
const bare = (word: string) =>
  word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/**
 * The query for a question: a page needs only one of the terms, and the
 * stop words are left out, so that bm25 ranks by the words that carry the
 * meaning. Null when the query is too short or too long, or when it would
 * find nothing the query for every word does not find: one term is left.
 */
export function ftsAnyQuery(q: string): string | null {
  const text = trimmed(q);
  if (!text) return null;
  const all = termsOf(text).filter((t) => t.phrase || bare(t.text) !== "");
  const kept = all.filter((t) => t.phrase || !STOP_WORDS.has(bare(t.text)));
  const terms = kept.length > 0 ? kept : all;
  if (terms.length < 2 && terms.length === termsOf(text).length) return null;
  if (terms.length === 0) return null;
  return terms.map(ftsTerm).join(" OR ");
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
 * steps. Null for a loop, a
 * chain without an end or a target that is not a concept.
 */
export function replacementOf(page: PageRow): PageRow | null {
  const key = (p: PageRow) => `${p.bundle}\u0001${p.pageId}`;
  const known = new Map<string, PageRow>([[key(page), page]]);
  const direct = (p: PageRow): PageRow | null => {
    return p.supersededPage ? getPage(p.bundle, p.supersededPage) : null;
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
  language?: string | null;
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

export type SearchOptions = {
  /**
   * For a caller that takes whole questions: when the pages that hold every
   * word are fewer than `limit`, the pages that hold any of the words
   * follow them, without the stop words. The result names it in `mode`.
   */
  anyWord?: boolean;
};

/** Whether every hit holds every word, or pages with any of the words follow. */
export type SearchMode = "all-words" | "any-word";

/** Whether a facet of type, status, tier or staleness is set; then other kinds drop out. */
export function hasFacet(f: SearchFilter): boolean {
  return Boolean(f.type || f.status || f.tier || f.stale);
}

/** Where a hit stands. */
export type Hit = {
  language?: string | null;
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
};

export type FacetCount = { value: string; title: string; count: number };

export type SearchResult = {
  /** `any-word` only when `SearchOptions.anyWord` added pages. */
  mode: SearchMode;
  hits: Hit[];
  /** Every hit after all filters, before paging. */
  total: number;
  /** Per bundle the number of pages the query finds there, before the filters of bundles. */
  bundles: FacetCount[];
  /** The values of the facets among the hits after bundle, folder and "Current only". */
  facets: {
    language: FacetCount[];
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
};

const EMPTY: SearchResult = {
  mode: "all-words",
  hits: [],
  total: 0,
  bundles: [],
  facets: { language: [], type: [], status: [], tier: [], stale: [] },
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
  options: SearchOptions = {},
): SearchResult | null {
  const db = openIndex();
  if (!db) return null;
  const query = ftsQuery(q);
  if (!query) return EMPTY;
  const match = (fts: string): Row[] => {
    try {
      return db
        .prepare(
          `SELECT p.*, b.title AS bundle_title, b.uses_trust, s.location AS location_names,
                  snippet(search, ${TEXT_COLUMN}, '${OPEN}', '${CLOSE}', '…', 24) AS excerpt
           FROM search s
           JOIN page p ON p.bundle = s.bundle AND p.page_id = s.page_id
           JOIN bundle b ON b.slug = s.bundle
           WHERE search MATCH ?
           ORDER BY bm25(search, ${WEIGHTS}), b.title COLLATE NOCASE, p.title COLLATE NOCASE`,
        )
        .all(fts) as Row[];
    } catch {
      return [];
    }
  };
  const strict = match(query);
  const first = collect(strict, "all-words", filter, limit, offset, now);
  const any = options.anyWord ? ftsAnyQuery(q) : null;
  // By the limit alone, not the offset: every page of a result is of one mode.
  if (!any || first.total >= limit) return first;
  // The pages with every word stay in front, in their order.
  const key = (r: Row) => `${String(r.bundle)}\u0001${String(r.page_id)}`;
  const seen = new Set(strict.map(key));
  const more = match(any).filter((r) => !seen.has(key(r)));
  if (more.length === 0) return first;
  const both = collect([...strict, ...more], "any-word", filter, limit, offset, now);
  return both.total > first.total ? both : first;
}

/** The result from the rows of a query, in their order, under the filter. */
function collect(
  rows: Row[],
  mode: SearchMode,
  filter: SearchFilter,
  limit: number,
  offset: number,
  now: Date,
): SearchResult {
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
    };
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

  if (filter.bundles) list = list.filter((c) => filter.bundles!.has(c.page.bundle));

  const chosen = filter.bundle ?? null;
  if (chosen && !isSlug(chosen)) return { ...EMPTY, mode, bundles };
  if (chosen) list = list.filter((c) => c.page.bundle === chosen);

  if (filter.current) list = currentOnly(list, now);

  const language = (c: Candidate) => c.page.scp?.lang ?? "unknown";
  const facets = {
    language: count(list, language),
    type: count(list, (c) => (c.facts ? c.page.type : null)),
    status: count(list, (c) => c.facts?.status ?? null),
    tier: count(list, (c) => c.facts?.tier ?? null),
    stale: count(list, (c) => c.facts?.stale ?? null),
  };

  if (filter.language) list = list.filter((c) => language(c) === filter.language);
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
    language: c.page.scp?.lang ?? null,
    pageId: c.page.pageId,
    title: c.page.title,
    href: pageHrefOf(c.page.bundle, c.page.route),
    kind: c.page.kind,
    type: c.page.kind === "concept" ? c.page.type : null,
    location: c.location,
    excerpt: c.excerpt,
    markers: c.facts?.markers ?? NO_MARKERS,
    replacementFor: c.replacementFor,
  }));
  return { mode, hits, total: list.length, bundles, facets };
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

/** A page as the search holds it: its title and its visible text. */
export type SearchDocument = { bundle: string; pageId: string; title: string; text: string };

/** Every page of the index with the text the search looks through; empty without an index. */
export function searchDocuments(): SearchDocument[] {
  const rows = openIndex()
    ?.prepare("SELECT bundle, page_id, title, text FROM search ORDER BY bundle, page_id")
    .all() as { bundle: string; page_id: string; title: string; text: string }[] | undefined;
  return (rows ?? []).map((r) => ({
    bundle: r.bundle,
    pageId: r.page_id,
    title: r.title,
    text: r.text,
  }));
}

/** The words of an excerpt that is not cut around a match. */
const EXCERPT_WORDS = 40;

/**
 * A page as a hit, for a ranking that is not the full-text search: the
 * excerpt is its text from `start` on, without a mark. Null for a page the
 * index does not hold.
 */
export function pageHit(
  bundle: string,
  pageId: string,
  start = 0,
  now: Date = new Date(),
): Hit | null {
  const page = getPage(bundle, pageId);
  const row = openIndex()
    ?.prepare("SELECT location, text FROM search WHERE bundle = ? AND page_id = ?")
    .get(bundle, pageId) as { location: string; text: string } | undefined;
  if (!page || !row) return null;
  const from = start > 0 && start < row.text.length ? start : 0;
  const words = row.text.slice(from).trim().split(/\s+/);
  const text =
    (from > 0 ? "… " : "") +
    words.slice(0, EXCERPT_WORDS).join(" ") +
    (words.length > EXCERPT_WORDS ? " …" : "");
  return {
    bundle,
    bundleTitle: bundleTitle(bundle),
    language: page.scp?.lang ?? null,
    pageId,
    title: page.title,
    href: pageHrefOf(bundle, page.route),
    kind: page.kind,
    type: page.kind === "concept" ? page.type : null,
    location: row.location.split(SEARCH_SEPARATOR).slice(0, -1),
    excerpt: text ? [{ text }] : [],
    markers: markersOf(page, bundleUsesTrust(bundle), now),
    replacementFor: null,
  };
}

export type Suggestion = { title: string; href: string; context: string };

/**
 * Suggestions while typing: titles that begin with the terms; with `bundle`
 * (a slug, or several) only of those bundles.
 */
export function suggestions(
  q: string,
  limit = SUGGESTIONS,
  bundle: string | readonly string[] | null = null,
): Suggestion[] | null {
  const only = bundle === null ? null : typeof bundle === "string" ? [bundle] : [...bundle];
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
         WHERE search MATCH ?${only === null ? "" : ` AND s.bundle IN (${only.map(() => "?").join(", ") || "NULL"})`}
         ORDER BY bm25(search, ${WEIGHTS}), b.title COLLATE NOCASE, s.title COLLATE NOCASE
         LIMIT ?`,
      )
      .all(query, ...(only ?? []), limit) as Array<{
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
    language: one("language"),
    type: one("type"),
    status: one("status", STATUS_VALUES),
    tier: one("tier", TRUST_TIERS),
    stale: one("stale", STALE_VALUES),
    current: params.get("current") === "1",
  };
}
