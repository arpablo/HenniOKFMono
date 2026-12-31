import type { LocalFinding } from "./findings.ts";

/**
 * Against which version of OKF a bundle is checked: always 0.3, or the one it
 * declares. Every bundle is read the same way in both cases; only the
 * findings and with them the conformance differ. A bundle that declares no
 * version or one that is not known is checked against 0.3.
 */

export const CHECKS = ["latest", "declared"] as const;
/** `latest`: always OKF 0.3; `declared`: the version a bundle declares. */
export type Check = (typeof CHECKS)[number];

export type CheckedVersion = "0.1" | "0.2" | "0.3";

/** The version a bundle is checked against. */
export function checkedVersion(declared: string | null, check: Check): CheckedVersion {
  return check === "declared" && (declared === "0.1" || declared === "0.2") ? declared : "0.3";
}

/**
 * Codes for rules that 0.3 brought and that change nothing in what a page
 * shows: extension keys start with `x-` (§4.1), a path field from the bundle
 * root begins with `/` (§6.2), and a `log.md` has no front matter (§9).
 */
const ONLY_IN_03: readonly LocalFinding["code"][] = [
  "extension-unprefixed",
  "path-fallback",
  "log-front-matter",
];

/**
 * The findings of a bundle under the version it is checked against, from
 * those under 0.3. For 0.1 and 0.2 the rules that only 0.3 has go, and their
 * own come in: every Markdown file but the reserved ones has a `type`, and
 * the root `index.md` has no key beside `okf_version`.
 */
export function findingsUnder(
  version: CheckedVersion,
  findings: readonly LocalFinding[],
  /** The front matter of the root `index.md`. */
  root: Record<string, unknown> | null,
): LocalFinding[] {
  if (version === "0.3") return [...findings];
  const own: LocalFinding[] = findings
    .filter((f) => !ONLY_IN_03.includes(f.code))
    .map((f) => (f.code === "not-a-concept" ? { ...f, code: "type-required" } : f));
  const keys = Object.keys(root ?? {}).filter((k) => k !== "okf_version");
  if (keys.length > 0) {
    own.push({
      code: "root-index-keys",
      file: "index.md",
      line: 1,
      text: `OKF ${version} allows only okf_version in the front matter of the root index.md, not ${keys.join(", ")}. If the bundle follows OKF 0.3, declare okf_version "0.3".`,
    });
  }
  return own;
}
