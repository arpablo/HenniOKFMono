import { normalize } from "./encoder";
import type { Matrix } from "./store";

/** A page a ranking found, with the start of its best passage. */
export type Ranked = { bundle: string; pageId: string; start: number; score: number };

/**
 * The pages closest to a query: the dot product with every vector whose
 * page is allowed, a page counting with its best passage, the closest
 * first. Ties go by bundle and page, so that the order is stable. The scan
 * is exact; at a few thousand passages it takes well under a millisecond.
 */
export function rankSemantic(
  query: Float32Array,
  matrix: Matrix,
  allowed: (bundle: string, pageId: string) => boolean,
  limit: number,
): Ranked[] {
  const { dimensions, rows, data } = matrix;
  if (query.length !== dimensions) return [];
  const best = new Map<string, Ranked>();
  const verdict = new Map<string, boolean>();
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const key = `${row.bundle}\u0001${row.pageId}`;
    let ok = verdict.get(key);
    if (ok === undefined) {
      ok = allowed(row.bundle, row.pageId);
      verdict.set(key, ok);
    }
    if (!ok) continue;
    let score = 0;
    const base = r * dimensions;
    for (let i = 0; i < dimensions; i++) score += query[i] * data[base + i];
    const known = best.get(key);
    if (!known || score > known.score) {
      best.set(key, { bundle: row.bundle, pageId: row.pageId, start: row.start, score });
    }
  }
  return [...best.values()].sort(byScore).slice(0, limit);
}

/**
 * The pages closest to a page of the matrix, itself not among them: the
 * cosine of the mean vectors of their passages, at least `from`, the closest
 * first, ties as in `rankSemantic()`. The mean says what a page is about as
 * a whole, where the best passage would let one shared remark decide. A page
 * without vectors has no related pages.
 */
export function rankRelated(
  page: { bundle: string; pageId: string },
  matrix: Matrix,
  allowed: (bundle: string, pageId: string) => boolean,
  limit: number,
  from: number,
): Ranked[] {
  const { dimensions, rows, data } = matrix;
  // The passages of a page lie next to each other: the matrix is read in their order.
  const pages: { bundle: string; pageId: string; first: number; end: number }[] = [];
  for (let r = 0; r < rows.length; r++) {
    const { bundle, pageId } = rows[r];
    const last = pages.at(-1);
    if (last?.bundle === bundle && last.pageId === pageId) last.end = r + 1;
    else pages.push({ bundle, pageId, first: r, end: r + 1 });
  }
  const mean = ({ first, end }: { first: number; end: number }) => {
    const v = new Float32Array(dimensions);
    for (let r = first; r < end; r++) {
      for (let i = 0; i < dimensions; i++) v[i] += data[r * dimensions + i];
    }
    return normalize(v);
  };
  const isPage = (p: { bundle: string; pageId: string }) =>
    p.bundle === page.bundle && p.pageId === page.pageId;
  const own = pages.find(isPage);
  if (!own) return [];
  const query = mean(own);
  const found: Ranked[] = [];
  for (const p of pages) {
    if (isPage(p) || !allowed(p.bundle, p.pageId)) continue;
    const v = mean(p);
    let score = 0;
    for (let i = 0; i < dimensions; i++) score += query[i] * v[i];
    if (score >= from) {
      found.push({ bundle: p.bundle, pageId: p.pageId, start: rows[p.first].start, score });
    }
  }
  return found.sort(byScore).slice(0, limit);
}

const byScore = (a: Ranked, b: Ranked) =>
  b.score - a.score ||
  (a.bundle < b.bundle ? -1 : a.bundle > b.bundle ? 1 : 0) ||
  (a.pageId < b.pageId ? -1 : a.pageId > b.pageId ? 1 : 0);

/** The constant of reciprocal rank fusion. */
export const RRF_K = 60;

/**
 * Reciprocal rank fusion: a key gets `1 / (60 + rank)` from each list that
 * holds it, ranks from one, and the keys come back by their sum, ties by
 * the key. The sums are no probabilities and say nothing outside one query.
 */
export function fuse(lists: ReadonlyArray<readonly string[]>): string[] {
  const sums = new Map<string, number>();
  for (const list of lists) {
    list.forEach((key, i) => sums.set(key, (sums.get(key) ?? 0) + 1 / (RRF_K + i + 1)));
  }
  return [...sums]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([key]) => key);
}
