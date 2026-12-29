import type { Database } from "better-sqlite3";
import {
  type ConceptColumns,
  type PageRow,
  conceptFields,
  getPage,
  openIndex,
} from "./read.ts";
import { pageHrefOf } from "./config.ts";
import { SEARCH_SEPARATOR } from "./schema.ts";
import { normalizeTag } from "./tag-model.ts";
import { type Vocabulary, vocabulary } from "./vocabulary.ts";
import { wordsNear } from "./words.ts";
import type { EffectiveStatus } from "@okfmono/okf/metadata";
import { TRUST_TIERS, type TrustTier, followReplacement, pageTrust } from "@okfmono/okf/trust";

/**
 * The full-text search over the bundles with the facets of
 * trust and lifecycle. FTS5
 * with `unicode61 remove_diacritics 2`, every word as a prefix, ranked by
 * bm25; the excerpt as text segments with the match marked instead of HTML.
 * A page must hold every word; a caller that takes questions lets the pages
 * with any of the words follow (`SearchOptions.anyWord`), and one with a
 * ranking by meaning adds its pages (`SearchOptions.close`). A word that
 * stands on no page can be corrected first (`SearchOptions.correct`). A word
 * the shared vocabulary knows as a tag also finds the pages that carry that tag
 * under another of its names (`vocabulary.ts`).
 *
 * Tier and staleness are computed at query time from the stored instants and
 * `now`; they are never stored.
 *
 * A search has two steps. The first reads of every match only the columns
 * that rank, filter and count need. The second reads the location and the
 * excerpt, for the hits it returns: an excerpt costs far more than the match.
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
 * The query for every word in which a word that names a tag of the shared
 * vocabulary may also stand as one of its other names, among the tags of the
 * page. Null when no word of the query does.
 */
function ftsSynonymQuery(q: string, terms: Vocabulary): string | null {
  const text = trimmed(q);
  if (!text) return null;
  let any = false;
  const parts = termsOf(text).map((t) => {
    const names = terms
      .synonyms("tag", unsigned(t.text))
      .map((n) => n.replace(/"/g, "").trim())
      .filter(Boolean);
    if (names.length < 2) return ftsTerm(t);
    any = true;
    return `(${ftsTerm(t)} OR tags : (${names.map((n) => `"${n}"`).join(" OR ")}))`;
  });
  return any ? parts.join(" AND ") : null;
}

/**
 * Every page the query for every word finds, then those it finds only through
 * the other names of a tag. A bundle that is exempt from the shared vocabulary
 * is not asked for those.
 */
function strictMatches(db: Database, q: string, terms: Vocabulary, ranked = true): Match[] {
  const strict = matches(db, ftsQuery(q)!, ranked);
  const wider = ftsSynonymQuery(q, terms);
  if (!wider) return strict;
  const seen = new Set(strict.map((m) => keyOf(m.page)));
  return [
    ...strict,
    ...matches(db, wider, ranked).filter(
      (m) => !seen.has(keyOf(m.page)) && terms.sharedFor(m.page.bundle),
    ),
  ];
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

/** A word without the signs at its ends. */
const unsigned = (word: string) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/** A word as the stop words hold it: lower case, without signs at its ends. */
const bare = (word: string) => unsigned(word.toLowerCase());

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
export function pageFacts(
  page: ConceptColumns & Pick<PageRow, "kind">,
  usesTrust: boolean,
  now: Date,
): PageFacts | null {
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

/** What the chain of replacements needs of the page it starts from. */
type ChainStart = Pick<
  PageRow,
  "bundle" | "pageId" | "kind" | "supersededPage" | "statusEffective"
>;

/**
 * The end of the `superseded_by` chain of a deprecated page: the first page that is not deprecated, at most 10
 * steps. Null for a loop, a
 * chain without an end or a target that is not a concept.
 */
export function replacementOf(page: ChainStart): PageRow | null {
  const known = new Map<string, PageRow>();
  const end = followReplacement(keyOf(page), (k) => {
    const p: ChainStart | undefined = known.get(k) ?? (k === keyOf(page) ? page : undefined);
    if (!p || p.kind !== "concept") return null;
    const r = p.supersededPage ? getPage(p.bundle, p.supersededPage) : null;
    if (r) known.set(keyOf(r), r);
    return {
      replacement: r && r.kind === "concept" ? keyOf(r) : null,
      deprecated: p.statusEffective === "deprecated",
    };
  });
  return end ? (known.get(end) ?? null) : null;
}

/** A page of the index as one string. */
const keyOf = (p: { bundle: string; pageId: string }) => `${p.bundle}\u0001${p.pageId}`;

export type SearchFilter = {
  language?: string | null;
  /** One bundle by its slug. */
  bundle?: string | null;
  /** A set of slugs, such as those of a folder and its subfolders. */
  bundles?: ReadonlySet<string> | null;
  type?: string | null;
  /** Only pages that carry every one of these tags, in any spelling of a tag. */
  tags?: readonly string[] | null;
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
  /**
   * Puts the closest word of the index in place of a word that stands on no
   * page the reader sees. The result names the change in `corrected`.
   */
  correct?: boolean;
  /**
   * The pages closest in meaning, the closest first, from a ranking that is
   * not the full-text search, chosen with `rankable()`. When the pages that
   * hold every word are fewer than `limit`, these follow them, mixed with
   * those that hold any of the words. The result names it in `mode`.
   */
  close?: readonly ClosePage[] | null;
};

/** A page a ranking by meaning found, with the place in its text where the best passage begins. */
export type ClosePage = { bundle: string; pageId: string; start: number };

/**
 * Whether every hit holds every word, or pages with any of the words follow,
 * or pages close in meaning.
 */
export type SearchMode = "all-words" | "any-word" | "hybrid";

/** A word of a query and the word of the index that was searched in its place. */
export type Correction = { from: string; to: string };

/** The constant of reciprocal rank fusion. */
const RRF_K = 60;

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
  /** `any-word` only when `SearchOptions.anyWord` added pages, `hybrid` when `close` did. */
  mode: SearchMode;
  /** The words searched in place of others; empty without `SearchOptions.correct`. */
  corrected: Correction[];
  hits: Hit[];
  /** Every hit after all filters, before paging. */
  total: number;
  /** How many of them the words found; the others are only close in meaning. */
  byWords: number;
  /** Per bundle the number of pages the words find there, before the filters of bundles. */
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

/** What ranking, filters and facets need of a page; `pageFacts` reads the rest. */
type MatchPage = ConceptColumns &
  Pick<
    PageRow,
    "bundle" | "pageId" | "route" | "kind" | "title" | "type" | "supersededPage"
  > & {
    language: string | null;
  };

/** A page the query finds, or the replacement that stands in its place. */
type Match = {
  page: MatchPage;
  bundleTitle: string;
  usesTrust: boolean;
  /** The row of the search document and the query that found it; null for a replacement. */
  found: { doc: number; fts: string } | null;
  /** Worked out once the bundles are filtered; null for a page that is no concept. */
  facts?: PageFacts | null;
  replacementFor: string | null;
  /** Where the best passage begins, for a page that is only close in meaning. */
  start?: number;
};

const EMPTY: SearchResult = {
  mode: "all-words",
  corrected: [],
  hits: [],
  total: 0,
  byWords: 0,
  bundles: [],
  facets: { language: [], type: [], status: [], tier: [], stale: [] },
};

function count(list: Match[], value: (c: Match) => string | null): FacetCount[] {
  const counts = new Map<string, number>();
  for (const c of list) {
    const v = value(c);
    if (v !== null) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts]
    .map(([v, n]) => ({ value: v, title: v, count: n }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

type MatchRow = Record<string, string | null> & { doc: number; uses_trust: number };

/** The columns of a `MatchPage`, from the table `page` as `p`. */
const MATCH_COLUMNS = `p.bundle, p.page_id, p.route, p.kind, p.title, p.type,
                p.generated, p.verified, p.status_raw, p.status_effective, p.superseded_page,
                p.stale_after_raw, p.stale_after,
                CASE WHEN p.scp_revision IS NULL THEN NULL ELSE p.scp_lang END AS language`;

function matchPage(r: Record<string, string | null>): MatchPage {
  // Without an event no page has a tier, whatever `generated` says.
  const checked = r.verified !== null && r.verified !== "[]";
  return {
    bundle: r.bundle!,
    pageId: r.page_id!,
    route: r.route!,
    kind: r.kind as PageRow["kind"],
    title: r.title!,
    type: r.type,
    generated: checked && r.generated !== null ? JSON.parse(r.generated) : null,
    verified: checked ? JSON.parse(r.verified!) : [],
    statusRaw: r.status_raw,
    statusEffective: r.status_effective as PageRow["statusEffective"],
    staleAfterRaw: r.stale_after_raw,
    staleAfter: r.stale_after,
    supersededPage: r.superseded_page,
    language: r.language,
    contract: null,
  };
}

/** The rows the query finds and the reader sees; the views `page` and `bundle` hide the others. */
const FOUND = `FROM search s
  JOIN page p ON p.bundle = s.bundle AND p.page_id = s.page_id
  JOIN bundle b ON b.slug = s.bundle
  WHERE search MATCH ?`;

/**
 * Every page the query finds, without its text. A query FTS5 does not
 * understand finds nothing. `ranked` false leaves out the order, for a count.
 */
function matches(db: Database, fts: string, ranked = true): Match[] {
  let rows: MatchRow[];
  try {
    rows = db
      .prepare(
        `SELECT s.rowid AS doc, ${MATCH_COLUMNS},
                b.title AS bundle_title, b.uses_trust
         ${FOUND}
         ${ranked ? `ORDER BY bm25(search, ${WEIGHTS}), b.title COLLATE NOCASE, p.title COLLATE NOCASE` : ""}`,
      )
      .all(fts) as MatchRow[];
  } catch {
    return [];
  }
  return rows.map((r) => ({
    page: matchPage(r),
    bundleTitle: r.bundle_title!,
    usesTrust: r.uses_trust === 1,
    found: { doc: r.doc, fts },
    replacementFor: null,
  }));
}

/**
 * The pages that carry every tag of the filter, by `keyOf()`; null where the
 * filter names no tag. One statement for all of them: the spelling of a tag
 * is compared as `normalizeTag()` writes it, which SQL cannot.
 */
function tagged(filter: SearchFilter, terms: Vocabulary): ReadonlySet<string> | null {
  const wanted = (filter.tags ?? [])
    .map(normalizeTag)
    .filter(Boolean)
    .map((t) => terms.asked("tag", t, filter));
  if (wanted.length === 0) return null;
  const rows = (openIndex()
    ?.prepare(
      `SELECT bundle, page_id AS pageId, tags FROM page
       WHERE tags <> '[]' AND (@bundle IS NULL OR bundle = @bundle)`,
    )
    .all({ bundle: filter.bundle || null }) ?? []) as {
    bundle: string;
    pageId: string;
    tags: string;
  }[];
  // Many pages of a bundle carry the same tags.
  const known = new Map<string, boolean>();
  const carries = ({ bundle, tags }: { bundle: string; tags: string }) => {
    const key = `${bundle}\u0001${tags}`;
    let all = known.get(key);
    if (all === undefined) {
      const own = new Set(
        (JSON.parse(tags) as string[]).map((t) => terms.nameOf("tag", t, bundle)),
      );
      known.set(key, (all = wanted.every((t) => own.has(t))));
    }
    return all;
  };
  return new Set(rows.filter(carries).map(keyOf));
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
  if (!ftsQuery(q)) return EMPTY;
  const terms = vocabulary();
  const { query: asked, corrected } = options.correct
    ? correctedQuery(db, q, terms)
    : { query: q, corrected: [] };
  const strict = strictMatches(db, asked, terms);
  let mode: SearchMode = "all-words";
  const carrying = tagged(filter, terms);
  let kept = narrow(strict, filter, carrying, now, terms);
  // By the limit alone, not the offset: every page of a result is of one mode.
  if (kept.list.length < limit) {
    // The pages with every word stay in front, in their order.
    const seen = new Set(strict.map((m) => keyOf(m.page)));
    const any = options.anyWord ? ftsAnyQuery(asked) : null;
    const some = any ? matches(db, any).filter((m) => !seen.has(keyOf(m.page))) : [];
    const close = (options.close ?? [])
      .filter((c) => !seen.has(keyOf(c)))
      .flatMap((c) => closeMatch(c) ?? []);
    if (some.length > 0 || close.length > 0) {
      const more = narrow([...strict, ...fused(some, close)], filter, carrying, now, terms);
      if (more.list.length > kept.list.length) {
        kept = more;
        mode = more.list.some((m) => m.start !== undefined) ? "hybrid" : "any-word";
      }
    }
  }
  const { list, bundles, facets } = kept;
  return {
    mode,
    corrected,
    hits: hitsOf(db, list.slice(offset, offset + limit)),
    total: list.length,
    byWords: list.filter((m) => m.start === undefined).length,
    bundles,
    facets,
  };
}

/**
 * The query with the closest word of the index in place of each word that
 * begins no word on a page the reader sees. Among words equally close the
 * one on most of those pages wins. Words quoted together stay, and so does a
 * name of a tag of the shared vocabulary, which finds that tag.
 */
function correctedQuery(
  db: Database,
  q: string,
  vocabulary: Vocabulary,
): { query: string; corrected: Correction[] } {
  const pages = db.prepare(`SELECT count(*) ${FOUND}`).pluck();
  const stands = db.prepare(`SELECT 1 ${FOUND} LIMIT 1`).pluck();
  const corrected: Correction[] = [];
  const terms = termsOf(q.trim()).map((term) => {
    const from = unsigned(term.text);
    if (term.phrase || !from || vocabulary.synonyms("tag", from).length > 1) return term;
    if (stands.get(ftsTerm({ text: from, phrase: false }))) return term;
    for (const group of wordsNear(db, from)) {
      let best: { word: string; pages: number } | null = null;
      for (const word of group) {
        const n = pages.get(`"${word}"`) as number;
        if (n > (best?.pages ?? 0)) best = { word, pages: n };
      }
      if (best) {
        corrected.push({ from, to: best.word });
        return { text: best.word, phrase: false };
      }
    }
    return term;
  });
  if (corrected.length === 0) return { query: q, corrected };
  const query = terms.map((t) => (t.phrase ? `"${t.text}"` : t.text)).join(" ");
  // A correction may make the query a letter too long for the search.
  return query.length > MAX_LENGTH ? { query: q, corrected: [] } : { query, corrected };
}

/** A page close in meaning as a match; null for one the index does not hold or the reader does not see. */
function closeMatch({ bundle, pageId, start }: ClosePage): Match | null {
  const page = getPage(bundle, pageId);
  const row = page && bundleRow(bundle);
  if (!row) return null;
  return {
    page: { ...page, language: page.scp?.lang ?? null },
    bundleTitle: row.title,
    usesTrust: row.uses_trust === 1,
    found: null,
    replacementFor: null,
    start,
  };
}

/**
 * Two rankings as one: a page gets 1 / (60 + rank) from each that holds it.
 * A page in both keeps the match of the words, with its marked excerpt.
 */
function fused(words: Match[], close: Match[]): Match[] {
  if (close.length === 0) return words;
  const all = new Map<string, { match: Match; sum: number }>();
  for (const list of [words, close]) {
    list.forEach((match, i) => {
      const share = 1 / (RRF_K + i + 1);
      const known = all.get(keyOf(match.page));
      if (known) known.sum += share;
      else all.set(keyOf(match.page), { match, sum: share });
    });
  }
  // The sort is stable: at the same sum the words go first.
  return [...all.values()].sort((a, b) => b.sum - a.sum).map((e) => e.match);
}

/**
 * Whether a page may stand in the result of a search under a filter: what a
 * ranking by meaning asks before it chooses its closest pages, so that the
 * filter and the visibility hold for them too. A ranking asks for every page
 * it holds, so the pages are read at the first question, all in one statement.
 */
export function rankable(
  filter: SearchFilter,
  now: Date = new Date(),
): (bundle: string, pageId: string) => boolean {
  let pages: ReadonlySet<string> | null = null;
  return (bundle, pageId) =>
    (pages ??= underFilter(filter, now)).has(keyOf({ bundle, pageId }));
}

/** Every page under a filter that the reader sees, by `keyOf()`; "Current only" replaces none here. */
function underFilter(filter: SearchFilter, now: Date): ReadonlySet<string> {
  const db = openIndex();
  if (!db) return new Set();
  const facets = hasFacet(filter) || filter.current || filter.language;
  const terms = vocabulary();
  const carrying = tagged(filter, terms);
  const type = filter.type ? terms.asked("type", filter.type, filter) : null;
  const rows = db
    .prepare(
      `SELECT ${facets ? `${MATCH_COLUMNS}, b.uses_trust` : "p.bundle, p.page_id"}
       FROM page p JOIN bundle b ON b.slug = p.bundle
       WHERE @bundle IS NULL OR p.bundle = @bundle`,
    )
    .all({ bundle: filter.bundle || null }) as MatchRow[];
  const pages = new Set<string>();
  for (const r of rows) {
    const key = keyOf({ bundle: r.bundle!, pageId: r.page_id! });
    if (!inBundles(r.bundle!, filter) || (carrying && !carrying.has(key))) continue;
    if (facets) {
      const page = matchPage(r);
      const facts = pageFacts(page, r.uses_trust === 1, now);
      if (filter.current && (facts?.status === "deprecated" || facts?.status === "unknown")) {
        continue;
      }
      if (filter.language && (page.language ?? "unknown") !== filter.language) continue;
      if (hasFacet(filter) && !inFacets(page, facts, filter, type, terms)) continue;
    }
    pages.add(key);
  }
  return pages;
}

/**
 * The `total` of `search()` for the pages with every word, without ranking
 * them or reading a hit. Null without an index.
 */
export function countHits(
  q: string,
  filter: SearchFilter = {},
  now: Date = new Date(),
): number | null {
  const db = openIndex();
  if (!db) return null;
  const query = ftsQuery(q);
  if (!query) return 0;
  const terms = vocabulary();
  const carrying = tagged(filter, terms);
  if (
    filter.language ||
    filter.current ||
    carrying ||
    hasFacet(filter) ||
    ftsSynonymQuery(q, terms)
  ) {
    return narrow(strictMatches(db, q, terms, false), filter, carrying, now, terms).list.length;
  }
  try {
    const rows = db
      .prepare(`SELECT s.bundle AS bundle, count(*) AS n ${FOUND} GROUP BY s.bundle`)
      .all(query) as { bundle: string; n: number }[];
    return rows.filter((r) => inBundles(r.bundle, filter)).reduce((sum, r) => sum + r.n, 0);
  } catch {
    return 0;
  }
}

/** Whether a bundle passes the filters of bundles. */
const inBundles = (slug: string, filter: SearchFilter) =>
  (!filter.bundles || filter.bundles.has(slug)) && (!filter.bundle || filter.bundle === slug);

/** The matches under the filter, in their order, with the counts per bundle and facet. */
function narrow(
  all: Match[],
  filter: SearchFilter,
  carrying: ReadonlySet<string> | null,
  now: Date,
  terms: Vocabulary,
): { list: Match[] } & Pick<SearchResult, "bundles" | "facets"> {
  const perBundle = new Map<string, FacetCount>();
  for (const { page, bundleTitle, start } of all) {
    if (start !== undefined) continue;
    const f = perBundle.get(page.bundle);
    if (f) f.count++;
    else perBundle.set(page.bundle, { value: page.bundle, title: bundleTitle, count: 1 });
  }
  const bundles = [...perBundle.values()].sort(
    (a, b) => b.count - a.count || a.title.localeCompare(b.title),
  );

  let list = all.filter((c) => inBundles(c.page.bundle, filter));
  for (const c of list) {
    if (c.facts === undefined) c.facts = pageFacts(c.page, c.usesTrust, now);
  }

  if (filter.current) list = currentOnly(list, now);

  const language = (c: Match) => c.page.language ?? "unknown";
  const facets = {
    language: count(list, language),
    type: count(list, (c) =>
      c.facts && c.page.type ? terms.nameOf("type", c.page.type, c.page.bundle) : null,
    ),
    status: count(list, (c) => c.facts?.status ?? null),
    tier: count(list, (c) => c.facts?.tier ?? null),
    stale: count(list, (c) => c.facts?.stale ?? null),
  };

  if (filter.language) list = list.filter((c) => language(c) === filter.language);
  if (carrying) list = list.filter((c) => carrying.has(keyOf(c.page)));
  if (hasFacet(filter)) {
    const type = filter.type ? terms.asked("type", filter.type, filter) : null;
    list = list.filter(({ facts, page }) => inFacets(page, facts ?? null, filter, type, terms));
  }
  return { list, bundles, facets };
}

/**
 * Whether a page passes the facets of type, status, tier and staleness; none
 * but a concept does. `type` is the type of the filter as the vocabulary names it.
 */
const inFacets = (
  page: Pick<MatchPage, "bundle" | "type">,
  facts: PageFacts | null,
  filter: SearchFilter,
  type: string | null,
  terms: Vocabulary,
) =>
  facts !== null &&
  (!type || (page.type !== null && terms.nameOf("type", page.type, page.bundle) === type)) &&
  (!filter.status || facts.status === filter.status) &&
  (!filter.tier || facts.tier === filter.tier) &&
  (!filter.stale || facts.stale === filter.stale);

/** The matches as hits, with the location and the excerpt of each. */
function hitsOf(db: Database, list: Match[]): Hit[] {
  const byQuery = new Map<string, number[]>();
  for (const { found } of list) {
    if (!found) continue;
    const docs = byQuery.get(found.fts);
    if (docs) docs.push(found.doc);
    else byQuery.set(found.fts, [found.doc]);
  }
  const shown = new Map<number, { location: string; excerpt: string }>();
  for (const [fts, docs] of byQuery) {
    // The sign + keeps FTS5 from running the whole query once per row.
    const rows = db
      .prepare(
        `SELECT rowid AS doc, location,
                snippet(search, ${TEXT_COLUMN}, '${OPEN}', '${CLOSE}', '…', 24) AS excerpt
         FROM search WHERE search MATCH ? AND +rowid IN (SELECT value FROM json_each(?))`,
      )
      .all(fts, JSON.stringify(docs)) as { doc: number; location: string; excerpt: string }[];
    for (const r of rows) shown.set(r.doc, r);
  }
  const documents = documentsOf(list.filter((c) => !c.found).map((c) => c.page));
  return list.map((c): Hit => {
    const row = c.found ? shown.get(c.found.doc) : undefined;
    const document = documents.get(keyOf(c.page));
    return {
      bundle: c.page.bundle,
      bundleTitle: c.bundleTitle,
      language: c.page.language,
      pageId: c.page.pageId,
      title: c.page.title,
      href: pageHrefOf(c.page.bundle, c.page.route),
      kind: c.page.kind,
      type: c.page.kind === "concept" ? c.page.type : null,
      // The last name is the page itself; the location is the nodes above it.
      location: above((row ?? document)?.location),
      excerpt: row
        ? segments(row.excerpt)
        : excerptFrom(
            document?.text ?? "",
            c.start ?? 0,
            c.start === undefined ? 24 : EXCERPT_WORDS,
          ),
      markers: c.facts?.markers ?? NO_MARKERS,
      replacementFor: c.replacementFor,
    };
  });
}

/**
 * "Current only": leaves out deprecated pages and pages
 * with an unknown status and puts the end of the `superseded_by` chain in
 * place of a deprecated hit, once per result list. `draft` counts as current.
 */
function currentOnly(list: Match[], now: Date): Match[] {
  const present = new Set(list.map((c) => keyOf(c.page)));
  const out: Match[] = [];
  for (const c of list) {
    const status = c.facts?.status;
    if (status === "unknown") continue;
    if (status !== "deprecated") {
      out.push(c);
      continue;
    }
    const r = replacementOf(c.page);
    if (!r || present.has(keyOf(r))) continue;
    present.add(keyOf(r));
    // `superseded_by` names a page of the same bundle.
    out.push({
      page: { ...r, language: r.scp?.lang ?? null },
      bundleTitle: c.bundleTitle,
      usesTrust: c.usesTrust,
      found: null,
      facts: pageFacts(r, c.usesTrust, now),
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

/** The names above the last one of a search document, which is the page itself. */
const above = (location = "") => location.split(SEARCH_SEPARATOR).slice(0, -1);

/**
 * The search documents of some pages, by `keyOf()`. The table has no index on
 * a page, so that one lookup scans it: all of them share one scan.
 */
function documentsOf(
  pages: readonly Pick<PageRow, "bundle" | "pageId">[],
): Map<string, { location: string; text: string }> {
  const documents = new Map<string, { location: string; text: string }>();
  if (pages.length === 0) return documents;
  const keys = [...new Set(pages.map(keyOf))];
  const rows = (openIndex()
    ?.prepare(
      `SELECT bundle, page_id AS pageId, location, text FROM search
       WHERE bundle || char(1) || page_id IN (SELECT value FROM json_each(?)) LIMIT ?`,
    )
    .all(JSON.stringify(keys), keys.length) ?? []) as {
    bundle: string;
    pageId: string;
    location: string;
    text: string;
  }[];
  for (const r of rows) documents.set(keyOf(r), r);
  return documents;
}

/** The names of the outline above each of some pages, in their order. */
export function locationsOf(pages: readonly Pick<PageRow, "bundle" | "pageId">[]): string[][] {
  const documents = documentsOf(pages);
  return pages.map((p) => above(documents.get(keyOf(p))?.location));
}

/** The words of an excerpt that is not cut around a match. */
const EXCERPT_WORDS = 40;

/** The text of a page from a place on, without marking: the excerpt of a page no word found. */
function excerptFrom(whole: string, start: number, most: number): Segment[] {
  const from = start > 0 && start < whole.length ? start : 0;
  const words = whole.slice(from).trim().split(/\s+/);
  const text =
    (from > 0 ? "… " : "") + words.slice(0, most).join(" ") + (words.length > most ? " …" : "");
  return text ? [{ text }] : [];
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

/**
 * Pages as hits, for a ranking that is not the full-text search: the excerpt
 * is the text of a page from `start` on, without a mark. A page the index
 * does not hold, or the reader does not see, is left out.
 */
export function pageHits(pages: readonly ClosePage[], now: Date = new Date()): Hit[] {
  const db = openIndex();
  if (!db) return [];
  const found = pages.flatMap((p) => closeMatch(p) ?? []);
  for (const m of found) m.facts = pageFacts(m.page, m.usesTrust, now);
  return hitsOf(db, found);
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
