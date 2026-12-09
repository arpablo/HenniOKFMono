import type { ConceptPlace } from "@okfmono/okf-index/profile";

/**
 * Where `/concept/<id>` leads. Among the places in the language of the
 * reader (all places when none has it), those of the highest revision count;
 * one of them in the preferred bundle, or a single one, is the place to go
 * (decision 62). Otherwise the page lists every place, and says that the
 * reader has to choose when several tie.
 */
export function conceptChoice(
  places: readonly ConceptPlace[],
  { locale, bundle, all = false }: { locale: string; bundle?: string | null; all?: boolean },
): { go: ConceptPlace } | { list: ConceptPlace[]; tied: boolean } {
  const inLocale = places.filter(
    (p) => p.lang !== null && (p.lang === locale || p.lang.startsWith(`${locale}-`)),
  );
  const candidates = inLocale.length > 0 ? inLocale : places;
  const top = Math.max(...candidates.map((p) => p.revision));
  const tops = candidates.filter((p) => p.revision === top);
  if (!all) {
    const own = bundle ? tops.find((p) => p.bundle === bundle) : undefined;
    if (own) return { go: own };
    if (tops.length === 1) return { go: tops[0] };
  }
  return { list: [...places], tied: tops.length > 1 };
}
