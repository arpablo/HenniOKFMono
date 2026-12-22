import { styleText } from "node:util";
import { type Hit, search } from "@okfmono/okf-index/search";

const SHOWN = 5;

function showHit(hit: Hit): string {
  const excerpt = hit.excerpt.map((part) =>
    part.mark ? styleText("bold", part.text) : part.text,
  );
  return `${hit.title}  (${hit.bundleTitle})\n  ${excerpt.join("").replaceAll(/\s+/g, " ")}`;
}

/** The first pages that hold the words, or null when there is no index yet. */
export function searchPages(words: string): string | null {
  const result = search(words, {}, SHOWN, 0, new Date(), { correct: true });
  if (!result) return null;
  const corrected = result.corrected.map(({ from, to }) => `"${from}" read as "${to}"`);
  return [`${result.total} pages found`, ...corrected, ...result.hits.map(showHit)].join("\n");
}
