/**
 * Findings: what the application cannot show of a bundle as it is meant, or
 * where a bundle does not follow a rule of OKF.
 * Findings stop nothing; an application shows them (a status page, an agent tool) so
 * that they can be fixed at the source. The application never guesses in
 * their place.
 *
 * Codes are English, lowercase with hyphens. Every code has exactly one
 * severity. The labels are in the dictionaries (`t.findings.codes`); the text
 * of a finding is English and names the key or the line where it can.
 */

export const SEVERITIES = ["error", "warning", "info"] as const;
export type Severity = (typeof SEVERITIES)[number];

type CodeInfo = {
  severity: Severity;
  /** The rule of OKF v0.3, or of the version the text names, or "application" for the application's own codes. */
  rule: string;
  /** Whether the code decides conformance with the version of OKF the bundle is checked against. */
  conformance?: true;
};

/** Every code with its severity and the rule of OKF it concerns. */
export const FINDING_CODES = {
  "front-matter": { severity: "error", rule: "§4, §11.1(1)", conformance: true },
  "not-a-concept": { severity: "warning", rule: "§3.2(2)" },
  "index-missing": { severity: "warning", rule: "§8.1, §11.2" },
  "index-front-matter": {
    severity: "error",

    rule: "§8, §11.1(2)",
    conformance: true,
  },
  // Only in a bundle that is checked against 0.1 or 0.2 (`check-version.ts`).
  "type-required": { severity: "error", rule: "OKF 0.2 §11, OKF 0.1 §9", conformance: true },
  "root-index-keys": {
    severity: "error",
    rule: "OKF 0.2 §8, OKF 0.1 §11",
    conformance: true,
  },
  "log-front-matter": { severity: "error", rule: "§9, §11.1(2)", conformance: true },
  "log-date": { severity: "error", rule: "§9, §11.1(2)", conformance: true },
  "log-order": { severity: "warning", rule: "§9" },
  "okf-version-missing": { severity: "warning", rule: "§8.1" },
  "okf-version-unknown": { severity: "info", rule: "§12" },
  "value-unquoted": { severity: "warning", rule: "§4" },
  "legacy-key": { severity: "warning", rule: "§12.1, B.1" },
  "tags-scalar": { severity: "warning", rule: "§4.1, §11.2(2)" },
  "entry-incomplete": { severity: "warning", rule: "§11.2(3)" },
  "value-unknown": { severity: "warning", rule: "§11.2(4), §5.4" },
  "timestamp-malformed": { severity: "warning", rule: "§5" },
  "timestamp-date-only": { severity: "warning", rule: "§5" },
  "actor-malformed": { severity: "warning", rule: "§7" },
  "superseded-not-deprecated": { severity: "warning", rule: "§5.4" },
  "source-id-duplicate": { severity: "warning", rule: "§5.1" },
  "usage-window-missing": { severity: "warning", rule: "§5.1" },
  "footnote-source": { severity: "info", rule: "§4.2, §5.1" },
  "verification-outdated": { severity: "info", rule: "§5.3" },
  "path-unresolved": { severity: "warning", rule: "§6.2, §8.1" },
  "path-fallback": { severity: "warning", rule: "§6.2, §12.1" },
  "path-outside": { severity: "warning", rule: "§6" },
  "path-hidden": { severity: "warning", rule: "§3.2(4)" },
  "path-case-clash": { severity: "warning", rule: "§6" },
  "link-broken": { severity: "info", rule: "§6.1" },
  "link-scheme": { severity: "info", rule: "§6(1)" },
  "media-missing": { severity: "warning", rule: "§3.2(3)" },
  "media-type": { severity: "info", rule: "§3.2(3)" },
  "extension-unprefixed": { severity: "info", rule: "§4.1" },
  "runtime-missing": { severity: "warning", rule: "§10.2" },
  "computation-missing": { severity: "warning", rule: "§10.3" },
  "computation-twice": { severity: "warning", rule: "§10.3" },
  "computation-blocks": { severity: "warning", rule: "§10.3" },
  "attester-missing": { severity: "info", rule: "§10.2" },
  stale: { severity: "info", rule: "§5.5" },
  "map-empty": { severity: "warning", rule: "OKF-Map" },
  "map-entry": { severity: "warning", rule: "OKF-Map" },
  "map-cycle": { severity: "warning", rule: "OKF-Map" },
  "hazard-block": { severity: "info", rule: "OKF-Hazard" },
  "hazard-level": { severity: "warning", rule: "OKF-Hazard" },
  "hazard-image": { severity: "warning", rule: "OKF-Hazard" },
  "embed-inline": { severity: "warning", rule: "Embeds" },
  "embed-target": { severity: "warning", rule: "Embeds" },
  "embed-section": { severity: "warning", rule: "Embeds" },
  "embed-cycle": { severity: "warning", rule: "Embeds" },
  "embed-depth": { severity: "warning", rule: "Embeds" },
  "vocabulary-aliases": { severity: "warning", rule: "OKF-Typedef" },
  "vocabulary-duplicate": { severity: "warning", rule: "OKF-Typedef" },
  "scp-not-mapping": { severity: "error", rule: "SCP 0.2" },
  "scp-key-unknown": { severity: "info", rule: "SCP 0.2" },
  "scp-version-unknown": { severity: "warning", rule: "SCP 0.2" },
  "scp-id-invalid": { severity: "error", rule: "SCP 0.2" },
  "scp-id-duplicate": { severity: "error", rule: "SCP 0.2" },
  "scp-id-outside": { severity: "warning", rule: "SCP 0.2" },
  "scp-revision-invalid": { severity: "error", rule: "SCP 0.2" },
  "scp-lang-invalid": { severity: "error", rule: "SCP 0.2" },
  "scp-role-retired": { severity: "info", rule: "SCP 0.2" },
  "scp-relation-shape": { severity: "error", rule: "SCP 0.2" },
  "scp-relation-unknown": { severity: "info", rule: "SCP 0.2" },
  "scp-relation-target": { severity: "warning", rule: "SCP 0.2" },
  "scp-hazard-target": { severity: "info", rule: "SCP 0.2" },
  "scp-embed-language": { severity: "warning", rule: "SCP 0.2" },
  "scp-relation-cycle": { severity: "warning", rule: "SCP 0.2" },
  "scp-relation-superseded": { severity: "warning", rule: "SCP 0.2" },
  "scp-revision-diverged": { severity: "warning", rule: "SCP 0.2" },
  "scp-revision-decreased": { severity: "warning", rule: "SCP 0.2" },
  "scp-translation-outdated": { severity: "info", rule: "SCP 0.2" },
  "bundle-size": { severity: "error", rule: "application" },
  "bundle-duplicate": { severity: "warning", rule: "application" },
  "sources-file": { severity: "error", rule: "application" },
  "source-fetch": { severity: "error", rule: "application" },
  "source-empty": { severity: "warning", rule: "application" },
} as const satisfies Record<string, CodeInfo>;

export type FindingCode = keyof typeof FINDING_CODES;

export function isFindingCode(value: string): value is FindingCode {
  return Object.hasOwn(FINDING_CODES, value);
}

export function severityOf(code: FindingCode): Severity {
  return FINDING_CODES[code].severity;
}

/** The codes that decide conformance; two of them occur only under 0.1 and 0.2. */
export const CONFORMANCE_CODES: readonly FindingCode[] = (
  Object.keys(FINDING_CODES) as FindingCode[]
).filter((c) => (FINDING_CODES[c] as CodeInfo).conformance === true);

export type Finding = {
  code: FindingCode;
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
};

/** A finding as a module reports it, before the bundle and its slug are known. */
export type LocalFinding = {
  code: FindingCode;
  file: string | null;
  line?: number | null;
  text: string;
};

/** Counts per severity. */
export function countBySeverity(
  findings: Array<{ code: FindingCode }>,
): Record<Severity, number> {
  const counts: Record<Severity, number> = { error: 0, warning: 0, info: 0 };
  for (const f of findings) counts[severityOf(f.code)] += 1;
  return counts;
}

/**
 * Conformance with the version the bundle was checked against, OKF 0.3 unless
 * an application chose otherwise: only the marked codes decide it. Under 0.3 a
 * `.md` file without front matter or `type` does not make a bundle
 * non-conformant.
 */
export function conformance(findings: Array<{ code: FindingCode }>): {
  conformant: boolean;
  errors: number;
} {
  const errors = findings.filter((f) => CONFORMANCE_CODES.includes(f.code)).length;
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
