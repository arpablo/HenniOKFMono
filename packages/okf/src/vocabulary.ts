import { extensionType } from "./extension-types.ts";
import type { LocalFinding } from "./findings.ts";
import type { vocabularyRules } from "./rules/vocabulary.ts";

/**
 * Definitions of types and tags: a concept of the type `OKF-Typedef` says what
 * a type means, one of the type `OKF-Tagdef` what a tag means. The title of
 * the page is the name of the type or tag, its description says in a sentence
 * what it means, and its body says more. The key `x-okf-aliases` lists other
 * names for the same thing, so that a reader can take them together. Nothing
 * is rejected: a list that is none and a name claimed twice become findings
 * `vocabulary-...`. No profile is needed.
 *
 * Pure: it looks only at what it is given. Which definitions count for which
 * bundle is decided by whoever reads several (`vocabulary` of
 * `@okfmono/okf-index`).
 */

/** The codes of its findings. */
export type VocabularyCode = (typeof vocabularyRules)["rules"][number]["code"];

export const ALIASES_KEY = "x-okf-aliases";

/** What a definition is about. */
export const TERM_KINDS = ["type", "tag"] as const;
export type TermKind = (typeof TERM_KINDS)[number];

/** What a `type` of a page defines, or null for a page that is no definition. */
export function definedKind(type: unknown): TermKind | null {
  const kind = extensionType(type);
  return kind === "typedef" ? "type" : kind === "tagdef" ? "tag" : null;
}

/** How two names are compared: without regard to case and to the number of spaces. */
export function termKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/** The other names a page lists, each once, without the empty ones and its own name. */
export function readAliases(value: unknown, name: string): string[] {
  const list = typeof value === "string" ? [value] : Array.isArray(value) ? value : [];
  const seen = new Set([termKey(name)]);
  const aliases: string[] = [];
  for (const item of list) {
    if (typeof item !== "string" && typeof item !== "number") continue;
    const alias = String(item).trim().replace(/\s+/g, " ");
    const key = termKey(alias);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    aliases.push(alias);
  }
  return aliases;
}

const isName = (v: unknown) =>
  (typeof v === "string" && v.trim() !== "") || typeof v === "number";

/** What the reader needs of a page. */
export type DefinitionPageInput = {
  file: string;
  kind: "concept" | "index" | "log" | "other";
  title: string;
  frontMatter: Record<string, unknown> | null;
};

/** The findings of the definitions of a bundle: lists that are none, and names claimed twice. */
export function checkDefinitions(
  pages: readonly DefinitionPageInput[],
): LocalFinding<VocabularyCode>[] {
  const findings: LocalFinding<VocabularyCode>[] = [];
  const claimed = new Map<string, { file: string; name: string }>();
  const definitions = pages
    .filter((p) => p.kind === "concept")
    .flatMap((page) => {
      const kind = definedKind(page.frontMatter?.type);
      return kind ? [{ page, kind }] : [];
    });
  const claim = (kind: TermKind, name: string, file: string) => {
    const key = `${kind}:${termKey(name)}`;
    const first = claimed.get(key);
    if (!first) claimed.set(key, { file, name });
    else if (first.file !== file) {
      findings.push({
        code: "vocabulary-duplicate",
        file,
        line: null,
        text: `The ${kind} ${JSON.stringify(name)} is defined in ${first.file} already.`,
      });
    }
  };
  // A name comes before an alias, as when the definitions are used.
  for (const { page, kind } of definitions) claim(kind, page.title, page.file);
  for (const { page, kind } of definitions) {
    const raw = page.frontMatter?.[ALIASES_KEY];
    if (
      raw !== undefined &&
      raw !== null &&
      !isName(raw) &&
      !(Array.isArray(raw) && raw.every(isName))
    ) {
      findings.push({
        code: "vocabulary-aliases",
        file: page.file,
        line: null,
        text: `${ALIASES_KEY} is a list of names; what is no name is not read.`,
      });
    }
    for (const alias of readAliases(raw, page.title)) claim(kind, alias, page.file);
  }
  return findings;
}
