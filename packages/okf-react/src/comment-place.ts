import type { CommentKind } from "@okfmono/okf-comments/model";

/**
 * Finds the place of a comment again whose element ID is gone. The ID of a
 * place comes from its text, so that a correction of the text gives it a
 * new one. The comment kept the text of its place as excerpt (at most
 * `COMMENT_LIMITS.excerpt` characters, as the place gave it) and its kind;
 * among the places of the same kind on the page, the one whose text is
 * most like the excerpt is the place, when it is like enough and clearly
 * more like it than any other. Otherwise the place counts as not found and
 * the comment stands on the page as a whole, with its excerpt. An image is
 * found only by the same file name.
 */

/** A place of the page as the comment mode describes it. */
export type PlaceCandidate = { element: string; kind: CommentKind; excerpt: string };

/** How like the excerpt the best place must be, from 0 to 1. */
export const PLACE_LIKENESS = 0.6;
/** By how much the best place must be more like it than the second. */
export const PLACE_MARGIN = 0.1;

const normal = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();

/** The trigrams of a text, with their counts. */
function trigrams(text: string): Map<string, number> {
  const padded = `  ${text} `;
  const grams = new Map<string, number>();
  for (let i = 0; i + 3 <= padded.length; i++) {
    const g = padded.slice(i, i + 3);
    grams.set(g, (grams.get(g) ?? 0) + 1);
  }
  return grams;
}

/** The likeness of two texts by their trigrams (Dice), from 0 to 1. */
export function likeness(a: string, b: string): number {
  const x = normal(a);
  const y = normal(b);
  if (x === y) return 1;
  if (!x || !y) return 0;
  const gx = trigrams(x);
  const gy = trigrams(y);
  let shared = 0;
  let total = 0;
  for (const n of gx.values()) total += n;
  for (const n of gy.values()) total += n;
  for (const [g, n] of gx) shared += Math.min(n, gy.get(g) ?? 0);
  return (2 * shared) / total;
}

/**
 * The element ID of the place a comment belongs to now, or null when it is
 * not found: the stored one where it is still there, else the place most
 * like its excerpt.
 */
export function relocate(
  comment: { element: string; kind: CommentKind; excerpt: string },
  places: readonly PlaceCandidate[],
): string | null {
  if (!comment.element) return null;
  if (places.some((p) => p.element === comment.element)) return comment.element;
  if (!comment.excerpt) return null;
  const same = places.filter((p) => p.kind === comment.kind && p.element);
  if (comment.kind === "image") {
    const found = same.filter((p) => p.excerpt === comment.excerpt);
    return found.length === 1 ? found[0].element : null;
  }
  const scored = same
    .map((p) => ({ element: p.element, score: likeness(comment.excerpt, p.excerpt) }))
    .sort((a, b) => b.score - a.score);
  const [best, second] = scored;
  if (!best || best.score < PLACE_LIKENESS) return null;
  if (second && best.score - second.score < PLACE_MARGIN) return null;
  return best.element;
}
