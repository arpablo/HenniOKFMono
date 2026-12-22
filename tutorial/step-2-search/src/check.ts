import type { ReadBundle } from "@okfmono/okf/bundle";
import { conformance, countBySeverity, severityOf } from "@okfmono/okf/findings";

/** What is wrong with a bundle, as text, and whether it passes. */
export function checkBundle(bundle: ReadBundle): { ok: boolean; text: string } {
  const lines = bundle.findings.map((finding) => {
    const place = finding.line ? `${finding.file}:${finding.line}` : (finding.file ?? "bundle");
    return `  ${severityOf(finding.code)}  ${place}  ${finding.text}`;
  });
  const counts = countBySeverity(bundle.findings);
  const { conformant } = conformance(bundle.findings);
  const result = conformant ? "follows OKF 0.3" : "does not follow OKF 0.3";
  return {
    ok: counts.error === 0,
    text: [
      `${bundle.title} ${result}, errors: ${counts.error}, warnings: ${counts.warning}`,
      ...lines,
    ].join("\n"),
  };
}
