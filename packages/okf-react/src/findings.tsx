import type { ReactNode } from "react";
import {
  type Finding,
  SEVERITIES,
  type Severity,
  compareFindings,
} from "@okfmono/okf/findings";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * Findings as lists: one finding with its label, code, severity, file, line
 * and text; the findings of a group by severity, errors first, the info
 * findings folded; and all findings grouped by bundle or by the source they
 * concern. The text of a finding is English and stays so.
 */

export function FindingItem({ finding: f, t }: { finding: Finding; t: OkfLabels }) {
  return (
    <li className="okf-finding" data-code={f.code} data-severity={f.severity}>
      <span className="okf-finding__label">{t.findings.codes[f.code]}</span>{" "}
      <code className="okf-finding__code">
        {f.code} · {t.findings.severity[f.severity]}
      </code>
      <span className="okf-finding__place">
        {f.file ?? t.findings.wholeBundle}
        {f.line ? `, ${format(t.findings.line, { n: f.line })}` : ""}
      </span>
      <span lang="en" className="okf-finding__text">
        {f.text}
      </span>
    </li>
  );
}

/** The findings of one group by severity, errors first; the info findings folded. */
export function FindingGroups({ findings, t }: { findings: Finding[]; t: OkfLabels }) {
  const by = (s: Severity) => findings.filter((f) => f.severity === s).sort(compareFindings);
  if (findings.length === 0) return <p className="okf-findings__none">{t.findings.none}</p>;
  return (
    <div className="okf-findings">
      {SEVERITIES.map((s) => {
        const list = by(s);
        if (list.length === 0) return null;
        const items = (
          <ul className="okf-findings__list">
            {list.map((f, i) => (
              <FindingItem key={i} finding={f} t={t} />
            ))}
          </ul>
        );
        return s === "info" ? (
          <details key={s} className="okf-findings__group" data-severity={s}>
            <summary className="okf-findings__summary">
              {format(t.findings.showInfo, { n: list.length })}
            </summary>
            {items}
          </details>
        ) : (
          <div key={s} className="okf-findings__group" data-severity={s}>
            <h4 className="okf-findings__severity">
              {t.findings.severities[s]} ({list.length})
            </h4>
            {items}
          </div>
        );
      })}
    </div>
  );
}

/**
 * All findings grouped: first those about sources and lists (no bundle), then
 * one group per bundle in the order of `bundles`. `title` names a group: the
 * scope for findings without bundle, the slug of a bundle otherwise; it may
 * return more, such as the conformance of the bundle.
 */
export function FindingsByBundle({
  findings,
  bundles,
  title = (key) => key,
  t,
}: {
  findings: Finding[];
  /** The slugs in the order the groups stand in; a bundle without findings is left out. */
  bundles?: string[];
  title?: (key: string, bundle: boolean) => ReactNode;
  t: OkfLabels;
}) {
  if (findings.length === 0) return <p className="okf-findings__none">{t.findings.none}</p>;
  const scopes = [...new Set(findings.filter((f) => f.bundle === null).map((f) => f.scope))];
  const slugs = bundles ?? [
    ...new Set(findings.filter((f) => f.bundle !== null).map((f) => f.bundle as string)),
  ];
  const groups = [
    ...scopes.map((key) => ({
      key,
      bundle: false,
      list: findings.filter((f) => f.bundle === null && f.scope === key),
    })),
    ...slugs.map((key) => ({
      key,
      bundle: true,
      list: findings.filter((f) => f.bundle === key),
    })),
  ].filter((g) => g.list.length > 0);
  return (
    <div className="okf-findings-by-bundle">
      {groups.map((g) => (
        <section
          key={`${g.bundle ? "b" : "s"}:${g.key}`}
          className="okf-findings-by-bundle__group"
        >
          <h3 className="okf-findings-by-bundle__title">{title(g.key, g.bundle)}</h3>
          <FindingGroups findings={g.list} t={t} />
        </section>
      ))}
    </div>
  );
}
