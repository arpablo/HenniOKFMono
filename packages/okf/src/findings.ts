import { RULES, type RuleCode } from "./rules.ts";
import { SEVERITIES, type Severity } from "./rules/module.ts";

/**
 * Findings: what the application cannot show of a bundle as it is meant, or
 * where a bundle does not follow a rule of OKF.
 * Findings stop nothing; an application shows them (a status page, an agent tool) so
 * that they can be fixed at the source. The application never guesses in
 * their place.
 *
 * Codes are English, lowercase with hyphens. Every code has exactly one
 * severity. They and their labels come from the register of the rules
 * (`rules.ts`). The text of a finding is English and names the key or the
 * line where it can.
 */

export { SEVERITIES, type Severity };

export type FindingCode = RuleCode;

/** The code of a rule a bundle states: that bundle and the route of its page. */
export type OwnCode = `own:${string}`;
export const ownCode = (bundle: string, route: string): OwnCode => `own:${bundle}/${route}`;
export function isOwnCode(value: string): value is OwnCode {
  return value.startsWith("own:");
}

/** The page that states such a rule, in the bundle of the finding or in that of the shared rules; its title is the name of the finding. */
export type OwnRule = { title: string; bundle: string; route: string };

type CodeInfo = {
  severity: Severity;
  /** The rule of OKF v0.3, or of the version the text names, or "application" for the application's own codes. */
  rule: string;
  /** Whether the code decides conformance with the version of OKF the bundle is checked against. */
  conformance?: true;
};

/** Every code with its severity and the rule of OKF it concerns. */
export const FINDING_CODES = Object.fromEntries(
  Object.values(RULES).map(({ code, severity, source, conformance }) => [
    code,
    { severity, rule: source, ...(conformance && { conformance }) },
  ]),
) as Record<FindingCode, CodeInfo>;

export function isFindingCode(value: string): value is FindingCode {
  return Object.hasOwn(FINDING_CODES, value);
}

export function severityOf(code: FindingCode): Severity {
  return FINDING_CODES[code].severity;
}

/** The codes that decide conformance; two of them occur only under 0.1 and 0.2. */
export const CONFORMANCE_CODES: readonly FindingCode[] = (
  Object.keys(FINDING_CODES) as FindingCode[]
).filter((c) => FINDING_CODES[c].conformance === true);

export type Finding = {
  code: FindingCode | OwnCode;
  severity: Severity;
  /** The slug of the bundle, or null for a finding about a source or the list of sources. */
  bundle: string | null;
  /**
   * Where the finding belongs when there is no bundle, and the name of the
   * bundle in its source otherwise: the id of a source, `<source id>/<name>`
   * for a bundle of a collection, or the name of the list of sources.
   */
  scope: string;
  /** The file relative to the bundle root, or null for the whole bundle. */
  file: string | null;
  /** The line in the file, 1-based, if known. */
  line: number | null;
  text: string;
  /** The rule behind a code `own:...`; absent for any other. */
  own?: OwnRule;
};

/** A finding as a module reports it, before the bundle and its slug are known. */
export type LocalFinding<C extends FindingCode = FindingCode> = {
  code: C;
  file: string | null;
  line?: number | null;
  text: string;
};

/** Counts per severity; a finding of an own rule brings its severity along. */
export function countBySeverity(
  findings: Array<{ code: FindingCode } | { code: OwnCode; severity: Severity } | Finding>,
): Record<Severity, number> {
  const counts: Record<Severity, number> = { error: 0, warning: 0, info: 0 };
  for (const f of findings) counts["severity" in f ? f.severity : severityOf(f.code)] += 1;
  return counts;
}

/**
 * Conformance with the version the bundle was checked against, OKF 0.3 unless
 * an application chose otherwise: only the marked codes decide it. Under 0.3 a
 * `.md` file without front matter or `type` does not make a bundle
 * non-conformant. The rules of a bundle itself never decide it.
 */
export function conformance(findings: Array<{ code: FindingCode | OwnCode }>): {
  conformant: boolean;
  errors: number;
} {
  const codes: readonly string[] = CONFORMANCE_CODES;
  const errors = findings.filter((f) => codes.includes(f.code)).length;
  return { conformant: errors === 0, errors };
}

/** Sorting: errors first, then warnings, then info; inside by file, line and code. */
export function compareFindings(a: Finding, b: Finding): number {
  const s = SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity);
  if (s !== 0) return s;
  const fa = a.file ?? "";
  const fb = b.file ?? "";
  if (fa !== fb) return fa < fb ? -1 : 1;
  if ((a.line ?? 0) !== (b.line ?? 0)) return (a.line ?? 0) - (b.line ?? 0);
  return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
}
