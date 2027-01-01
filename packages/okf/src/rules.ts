import type { CheckedVersion } from "./check-version.ts";
import { computationsRules } from "./rules/computations.ts";
import { conceptSourcesRules } from "./rules/concept-sources.ts";
import { embedsRules } from "./rules/embeds.ts";
import { footnotesRules } from "./rules/footnotes.ts";
import { hazardsRules } from "./rules/hazards.ts";
import { indexFilesRules } from "./rules/index-files.ts";
import { libraryRules } from "./rules/library.ts";
import { librarySourcesRules } from "./rules/library-sources.ts";
import { lifecycleRules } from "./rules/lifecycle.ts";
import { limitsRules } from "./rules/limits.ts";
import { linksRules } from "./rules/links.ts";
import { logFilesRules } from "./rules/log-files.ts";
import { mapsRules } from "./rules/maps.ts";
import { pagesRules } from "./rules/pages.ts";
import { pathCaseRules } from "./rules/path-case.ts";
import { pathsRules } from "./rules/paths.ts";
import { reviewRules } from "./rules/review.ts";
import { rulePagesRules } from "./rules/rule-pages.ts";
import { scpRules } from "./rules/scp.ts";
import { scpLibraryRules } from "./rules/scp-library.ts";
import { valuesRules } from "./rules/values.ts";
import { versionRules } from "./rules/version.ts";
import { vocabularyRules } from "./rules/vocabulary.ts";
import type { Rule, RuleModule } from "./rules/module.ts";

/**
 * The register of the rules: every rule behind a finding, in modules by
 * topic (`rules/`). The codes, the severities, the labels and the versions of
 * OKF a rule belongs to all come from here. A new rule is an entry in a
 * module, or a module with its line in `RULE_MODULES`.
 */
export const RULE_MODULES = [
  pagesRules,
  limitsRules,
  versionRules,
  valuesRules,
  lifecycleRules,
  conceptSourcesRules,
  computationsRules,
  pathsRules,
  indexFilesRules,
  logFilesRules,
  pathCaseRules,
  footnotesRules,
  linksRules,
  mapsRules,
  hazardsRules,
  embedsRules,
  vocabularyRules,
  rulePagesRules,
  scpRules,
  scpLibraryRules,
  libraryRules,
  reviewRules,
  librarySourcesRules,
] as const satisfies readonly RuleModule[];

/** The code of a rule. */
export type RuleCode = (typeof RULE_MODULES)[number]["rules"][number]["code"];

/** The rules of modules by their code; a code that two rules have is a mistake in the code. */
export function rulesByCode(modules: readonly RuleModule[]): Map<string, Rule> {
  const rules = new Map<string, Rule>();
  for (const m of modules) {
    for (const rule of m.rules) {
      if (rules.has(rule.code)) throw new Error(`Two rules have the code "${rule.code}".`);
      rules.set(rule.code, rule);
    }
  }
  return rules;
}

/** Every rule by its code. */
export const RULES = Object.fromEntries(rulesByCode(RULE_MODULES)) as Record<RuleCode, Rule>;

const CODES = Object.keys(RULES) as RuleCode[];

/** The label of every code in a language. */
export function ruleLabels(language: keyof Rule["label"]): Record<RuleCode, string> {
  return Object.fromEntries(CODES.map((c) => [c, RULES[c].label[language]])) as Record<
    RuleCode,
    string
  >;
}

/**
 * The code a finding has under a version of OKF: its own, that of the rule
 * which stands in its place there, or null when the version has no such rule.
 */
export function codeUnder(version: CheckedVersion, code: RuleCode): RuleCode | null {
  const has = (c: RuleCode) => RULES[c].versions?.includes(version) ?? true;
  return has(code) ? code : (CODES.find((c) => RULES[c].replaces === code && has(c)) ?? null);
}
