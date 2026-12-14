import { createHash } from "node:crypto";
import type { Encoder } from "./encoder";

/** A page as the index holds it for the search. */
export type PageText = { bundle: string; pageId: string; title: string; text: string };

/** One piece of a page that is encoded as a whole. */
export type Passage = {
  ordinal: number;
  /** Where its text begins in the text of the page. */
  start: number;
  /** What the encoder gets, without the prefix of the model. */
  input: string;
  /** The SHA-256 of `input`. */
  hash: string;
};

const sha = (text: string) => createHash("sha256").update(text).digest("hex");

/** The title in front, so that a passage from the middle of a page says what it is about. */
const inputOf = (title: string, text: string) => (title ? `${title}\n${text}` : text);

/** The pieces a text is cut at: paragraphs, then sentences, with their offsets. */
function unitsOf(text: string): Array<{ start: number; text: string }> {
  const units: Array<{ start: number; text: string }> = [];
  for (const m of text.matchAll(/[^\n]+/g)) {
    const line = m[0];
    let from = 0;
    for (const s of line.matchAll(/[.!?…:;]\s+/g)) {
      const end = s.index + s[0].length;
      units.push({ start: m.index + from, text: line.slice(from, end) });
      from = end;
    }
    if (from < line.length) units.push({ start: m.index + from, text: line.slice(from) });
  }
  return units.filter((u) => u.text.trim() !== "");
}

/**
 * The passages of a page. A page that fits the model whole is one passage.
 * A longer one is cut at the ends of paragraphs and sentences into pieces
 * that fit, each with the title in front. A sentence longer than the model
 * takes is cut at words. The same page gives the same passages.
 */
export async function passagesOf(page: PageText, encoder: Encoder): Promise<Passage[]> {
  const text = page.text.trim();
  const offset = page.text.indexOf(text);
  const make = (ordinal: number, start: number, part: string): Passage => {
    const input = inputOf(page.title, part.trim());
    return { ordinal, start, input, hash: sha(input) };
  };
  const [whole, head] = await encoder.countTokens([inputOf(page.title, text), page.title]);
  if (whole <= encoder.maxTokens) return [make(0, offset, text)];

  // What is left for the text beside the title, with a little room for the joins.
  const budget = Math.max(16, encoder.maxTokens - head - 8);
  let units = unitsOf(text);
  let counts = await encoder.countTokens(units.map((u) => u.text));
  // A unit over the budget is cut at words, by its own ratio of characters to tokens.
  const cut: typeof units = [];
  for (const [i, unit] of units.entries()) {
    if (counts[i] <= budget) {
      cut.push(unit);
      continue;
    }
    const size = Math.max(1, Math.floor((unit.text.length / counts[i]) * budget * 0.8));
    let from = 0;
    while (from < unit.text.length) {
      let to = Math.min(unit.text.length, from + size);
      if (to < unit.text.length) {
        const space = unit.text.lastIndexOf(" ", to);
        if (space > from) to = space + 1;
      }
      cut.push({ start: unit.start + from, text: unit.text.slice(from, to) });
      from = to;
    }
  }
  if (cut.length !== units.length) {
    units = cut.filter((u) => u.text.trim() !== "");
    counts = await encoder.countTokens(units.map((u) => u.text));
  }

  const passages: Passage[] = [];
  let first = 0;
  let sum = 0;
  const close = (end: number) => {
    const from = units[first].start;
    const last = units[end - 1];
    passages.push(
      make(passages.length, offset + from, text.slice(from, last.start + last.text.length)),
    );
  };
  for (let i = 0; i < units.length; i++) {
    if (i > first && sum + counts[i] > budget) {
      close(i);
      first = i;
      sum = 0;
    }
    sum += counts[i];
  }
  if (first < units.length) close(units.length);
  return passages;
}
