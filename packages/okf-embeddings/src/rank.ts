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
