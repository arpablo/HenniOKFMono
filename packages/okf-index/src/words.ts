import type { Database } from "better-sqlite3";

/**
 * The words of the index that lie a slip of the keyboard away from a word.
 * The search asks for them when a word of a query stands on no page
 * (`SearchOptions.correct`).
 *
 * The words are read once per connection, and an index never changes under
 * its connection. They come from every bundle, also from those a reader does
 * not see: the caller keeps only a word that stands on a page the reader
 * sees, or a correction would tell what a hidden bundle holds.
 */

/** A shorter word is never corrected: too many others lie close to it. */
export const MIN_WORD = 4;
/** From this length on two slips are allowed, below it one. */
export const TWO_SLIPS = 10;

const LETTERS = /^\p{L}+$/u;

/** As the tokenizer of the index folds a word, and with ss for ß. */
export function fold(word: string): string {
  return word
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replaceAll("ß", "ss");
}

/**
 * The slips between two words: a letter too many, missing or wrong, or two
 * neighbours swapped. Infinity when there are more than `most`.
 */
export function slips(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return Infinity;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j++) {
      const wrong = a[i - 1] === b[j - 1] ? 0 : 1;
      let n = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + wrong);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        n = Math.min(n, before[j - 2] + 1);
      }
      row.push(n);
      if (n < least) least = n;
    }
    if (least > most) return Infinity;
    before = last;
    last = row;
  }
  return last[b.length] <= most ? last[b.length] : Infinity;
}

type Word = { word: string; folded: string };

/** The words of each connection by their first letter. */
const known = new WeakMap<Database, Map<string, Word[]>>();

function wordsOf(db: Database): Map<string, Word[]> {
  const have = known.get(db);
  if (have) return have;
  // A table of the connection, not of the file: the index is never written.
  db.exec(
    "CREATE VIRTUAL TABLE IF NOT EXISTS temp.search_words USING fts5vocab(main, search, row)",
  );
  const words = new Map<string, Word[]>();
  const terms = db
    .prepare("SELECT term FROM temp.search_words WHERE length(term) >= ?")
    .pluck()
    .all(MIN_WORD - 1) as string[];
  for (const term of terms) {
    if (!LETTERS.test(term)) continue;
    const word = { word: term, folded: fold(term) };
    const list = words.get(word.folded[0]);
    if (list) list.push(word);
    else words.set(word.folded[0], [word]);
  }
  known.set(db, words);
  return words;
}

/**
 * The words of the index close to a word, in groups with the same number of
 * slips, the closest group first. The first letter must be right. Empty for
 * a word that is too short or holds anything but letters.
 */
export function wordsNear(db: Database, word: string): string[][] {
  const folded = fold(word);
  if (folded.length < MIN_WORD || !LETTERS.test(folded)) return [];
  const most = folded.length >= TWO_SLIPS ? 2 : 1;
  const groups: string[][] = [];
  for (const w of wordsOf(db).get(folded[0]) ?? []) {
    const n = slips(folded, w.folded, most);
    if (n <= most) (groups[n] ??= []).push(w.word);
  }
  return groups.filter(Boolean);
}
