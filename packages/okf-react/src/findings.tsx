import type { ReactNode } from "react";
import {
  type Finding,
  type FindingCode,
  type OwnCode,
  type OwnRule,
  SEVERITIES,
  type Severity,
  compareFindings,
  countBySeverity,
} from "@okfmono/okf/findings";
import type { CheckedVersion } from "@okfmono/okf/check-version";
import { COVERAGE_GAPS, type Coverage, percentOf } from "@okfmono/okf/coverage";
import { type OlderNote, olderVersionsFor } from "@okfmono/okf/older-versions";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * Findings as lists: one finding with its label, code, severity, file, line
 * and text; the findings of a group by severity, errors first, the info
 * findings folded; all findings grouped by bundle or by the source they
 * concern; and the views of one bundle: its findings by file with a filter,
 * the counts per severity in a line, and the table that leads from a list of
 * bundles to the findings of each. The text of a finding is English and
 * stays so; that of an own rule is in the language of its page.
 */

/** The address of the page that states an own rule of a bundle. */
type RuleHref = (rule: OwnRule) => string | null;

/** What a finding is called: the label of its code, or the title of the rule of the bundle. */
function findingLabel(f: Finding, t: OkfLabels): string {
  return f.own?.title ?? (t.findings.codes as Record<string, string>)[f.code] ?? f.code;
}

export function FindingItem({
  finding: f,
  showFile = true,
  ruleHref = () => null,
  t,
}: {
  finding: Finding;
  /** Whether the place names the file; a list under the file names the line alone. */
  showFile?: boolean;
  /** The address of the page that states an own rule of a bundle. */
  ruleHref?: RuleHref;
  t: OkfLabels;
}) {
  const line = f.line ? format(t.findings.line, { n: f.line }) : "";
  const to = f.own ? ruleHref(f.own) : null;
  return (
    <li className="okf-finding" data-code={f.code} data-severity={f.severity}>
      <span className="okf-finding__label">{findingLabel(f, t)}</span>{" "}
      <code className="okf-finding__code">
        {!f.own
          ? f.code
          : f.own.bundle === f.bundle
            ? t.findings.ownRule
            : t.findings.sharedRule}{" "}
        · {t.findings.severity[f.severity]}
      </code>
      {to && (
        <>
          {" "}
          <a href={to} className="okf-finding__rule">
            {t.findings.toRule}
          </a>
        </>
      )}
      {showFile ? (
        <span className="okf-finding__place">
          {f.file ?? t.findings.wholeBundle}
          {line && `, ${line}`}
        </span>
      ) : (
        line && <span className="okf-finding__place">{line}</span>
      )}
      <span lang={f.own ? undefined : "en"} className="okf-finding__text">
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

/**
 * The counts per severity in a line, errors first: "Errors 2 · Warnings 3".
 * A severity without findings is left out; without any the line says so.
 */
export function FindingCounts({
  counts,
  t,
}: {
  counts: Record<Severity, number>;
  t: OkfLabels;
}) {
  const some = SEVERITIES.filter((s) => counts[s] > 0);
  if (some.length === 0) return <span className="okf-finding-counts">{t.findings.none}</span>;
  return (
    <span className="okf-finding-counts">
      {some.map((s) => (
        <span key={s} className="okf-finding-counts__item" data-severity={s}>
          {t.findings.severities[s]} {counts[s]}
        </span>
      ))}
    </span>
  );
}

/** What a filter of findings chooses: a severity, a code, both or neither. */
export type FindingFilterValue = {
  severity: Severity | null;
  code: FindingCode | OwnCode | null;
};

/** The findings a filter leaves. */
export function filterFindings(findings: Finding[], value: FindingFilterValue): Finding[] {
  return findings.filter(
    (f) =>
      (value.severity === null || f.severity === value.severity) &&
      (value.code === null || f.code === value.code),
  );
}

/**
 * The filter of a list of findings as links: every severity and every code
 * that occurs, each with its count. `href` gives the address of a choice; the
 * choice that is active leads back to all findings.
 */
export function FindingFilter({
  findings,
  value,
  href,
  t,
}: {
  /** All findings, unfiltered: the counts come from them. */
  findings: Finding[];
  value: FindingFilterValue;
  href: (value: FindingFilterValue) => string;
  t: OkfLabels;
}) {
  if (findings.length === 0) return null;
  const counts = countBySeverity(findings);
  const codes = new Map<FindingCode | OwnCode, number>();
  const titles = new Map(findings.map((f) => [f.code, f.own?.title ?? f.code]));
  for (const f of findings) {
    if (value.severity !== null && f.severity !== value.severity) continue;
    codes.set(f.code, (codes.get(f.code) ?? 0) + 1);
  }
  const chip = (key: string, label: string, n: number, active: boolean, to: string) => (
    <li key={key}>
      <a href={to} className="okf-finding-filter__link" aria-current={active || undefined}>
        {label} <span className="okf-finding-filter__count">{n}</span>
      </a>
    </li>
  );
  const none = value.severity === null && value.code === null;
  return (
    <nav className="okf-finding-filter" aria-label={t.findings.filter}>
      <ul className="okf-finding-filter__row" data-filter="severity">
        {chip(
          "all",
          t.findings.all,
          findings.length,
          none,
          href({ severity: null, code: null }),
        )}
        {SEVERITIES.filter((s) => counts[s] > 0).map((s) =>
          chip(
            s,
            t.findings.severities[s],
            counts[s],
            value.severity === s,
            href({ severity: value.severity === s ? null : s, code: null }),
          ),
        )}
      </ul>
      <ul className="okf-finding-filter__row" data-filter="code">
        {[...codes.keys()]
          .sort()
          .map((c) =>
            chip(
              c,
              titles.get(c) ?? c,
              codes.get(c) ?? 0,
              value.code === c,
              href({ severity: value.severity, code: value.code === c ? null : c }),
            ),
          )}
      </ul>
    </nav>
  );
}

/** The id of the section of a file in `FindingsByFile`; the whole bundle has `WHOLE_BUNDLE`. */
export const WHOLE_BUNDLE = "whole-bundle";
export function findingSectionId(file: string | null): string {
  return file ?? WHOLE_BUNDLE;
}

/**
 * The findings of one bundle by file: first those about the whole bundle,
 * then one section per file in the order of the names, inside errors first.
 * A section has the id of `findingSectionId()`, so that a page can lead to
 * its own findings. `fileHref` gives the address of the page of a file.
 */
export function FindingsByFile({
  findings,
  fileHref = () => null,
  ruleHref,
  t,
}: {
  findings: Finding[];
  fileHref?: (file: string) => string | null;
  ruleHref?: RuleHref;
  t: OkfLabels;
}) {
  if (findings.length === 0) return <p className="okf-findings__none">{t.findings.none}</p>;
  const files = [...new Set(findings.map((f) => f.file))].sort((a, b) =>
    a === null ? -1 : b === null ? 1 : a < b ? -1 : a > b ? 1 : 0,
  );
  return (
    <div className="okf-findings-by-file">
      {files.map((file) => {
        const list = findings.filter((f) => f.file === file).sort(compareFindings);
        const to = file === null ? null : fileHref(file);
        return (
          <section
            key={file ?? ""}
            id={findingSectionId(file)}
            className="okf-findings-by-file__group"
            data-file={file ?? ""}
          >
            <h3 className="okf-findings-by-file__title">
              {file === null ? t.findings.wholeBundle : to ? <a href={to}>{file}</a> : file}{" "}
              <span className="okf-findings-by-file__count">({list.length})</span>
            </h3>
            <ul className="okf-findings__list">
              {list.map((f, i) => (
                <FindingItem key={i} finding={f} showFile={false} ruleHref={ruleHref} t={t} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/**
 * How complete the optional statements of a bundle are, one bar per part:
 * described, reviewed, sourced. A bar with gaps opens and lists them, each
 * with its key and its files. These are no findings, so no count and no
 * filter names them. Nothing stands here for a bundle without a concept
 * that counts.
 */
export function CoverageBars({
  coverage,
  fileHref = () => null,
  t,
}: {
  /** From `coverageOf()` of `@okfmono/okf/coverage`. */
  coverage: Coverage;
  fileHref?: (file: string) => string | null;
  t: OkfLabels;
}) {
  const C = t.coverage;
  const all = coverage.concepts;
  if (all === 0) return null;
  const head = (p: Coverage["parts"][number]) => {
    const percent = percentOf(p.complete, all);
    return (
      <>
        <span className="okf-coverage__line">
          <span className="okf-coverage__name">{C.parts[p.part]}</span>
          <span className="okf-coverage__value">
            {format(C.count, { n: p.complete, all })} · <strong>{percent} %</strong>
          </span>
        </span>
        {/* The line above says it in words; the bar is for the eye. */}
        <span className="okf-coverage__track" aria-hidden="true">
          <span className="okf-coverage__fill" style={{ width: `${percent}%` }} />
        </span>
        <span className="okf-coverage__text">{C.texts[p.part]}</span>
      </>
    );
  };
  return (
    <section id="coverage" className="okf-coverage" aria-labelledby="coverage-title">
      <h2 id="coverage-title" className="okf-coverage__title">
        {C.title}
      </h2>
      <p className="okf-coverage__intro">
        {C.text}
        {coverage.deprecated > 0 && ` ${format(C.deprecated, { n: coverage.deprecated })}`}
      </p>
      {coverage.parts.map((p) =>
        p.gaps.length === 0 ? (
          <div key={p.part} className="okf-coverage__part" data-coverage={p.part}>
            {head(p)}
          </div>
        ) : (
          <details key={p.part} className="okf-coverage__part" data-coverage={p.part}>
            <summary className="okf-coverage__summary">
              {head(p)}
              <span className="okf-coverage__more">{C.show}</span>
            </summary>
            {p.gaps.map(({ gap, files }) => (
              <div key={gap} className="okf-coverage__gap" data-coverage-gap={gap}>
                <p>
                  <span className="okf-finding__label">{C.gaps[gap]}</span>{" "}
                  <code className="okf-finding__code">
                    {COVERAGE_GAPS[gap].key} · {COVERAGE_GAPS[gap].rule}
                  </code>{" "}
                  <span className="okf-coverage__value">
                    {files.length === 1 ? C.onePage : format(C.pages, { n: files.length })}
                  </span>
                </p>
                <ul className="okf-coverage__files">
                  {files.map((file) => {
                    const to = fileHref(file);
                    return <li key={file}>{to ? <a href={to}>{file}</a> : file}</li>;
                  })}
                </ul>
              </div>
            ))}
          </details>
        ),
      )}
    </section>
  );
}

/**
 * What a reader of an earlier version of OKF would find in a bundle, one
 * group per version: each note with its label, what it means, its keys and
 * its files, which fold when there are several. These are no findings, so no
 * count and no filter names them. A version without a note says so. Nothing
 * stands here for a bundle that is checked against 0.1 itself.
 */
export function OlderVersions({
  declared,
  checked = "0.3",
  notes,
  fileHref = () => null,
  t,
}: {
  /** The version the bundle declares, or null. */
  declared: string | null;
  /** The version its findings are about; only earlier ones have a group. */
  checked?: CheckedVersion;
  notes: OlderNote[];
  fileHref?: (file: string) => string | null;
  t: OkfLabels;
}) {
  const O = t.olderVersions;
  const versions = olderVersionsFor(declared, checked);
  if (versions.length === 0) return null;
  const fileLink = (file: string) => {
    const to = fileHref(file);
    return to ? <a href={to}>{file}</a> : file;
  };
  return (
    <section
      id="older-versions"
      className="okf-older-versions"
      aria-labelledby="older-versions-title"
    >
      <h2 id="older-versions-title" className="okf-older-versions__title">
        {O.title}
      </h2>
      <p className="okf-older-versions__text">{O.text}</p>
      {versions.map((version) => {
        const list = notes.filter((n) => n.version === version);
        return (
          <div key={version} className="okf-findings__group" data-older-version={version}>
            <h3 className="okf-findings-by-file__title">
              {format(version === declared ? O.declared : O.version, { version })}
            </h3>
            {list.length === 0 ? (
              <p className="okf-findings__none">{O.none}</p>
            ) : (
              <ul className="okf-findings__list">
                {list.map((n) => (
                  <li key={n.code} className="okf-finding" data-older-code={n.code}>
                    <span className="okf-finding__label">{O.codes[n.code]}</span>{" "}
                    <code className="okf-finding__code">
                      {n.breaks ? O.breaks : O.differs} · {n.rule}
                    </code>
                    <span className="okf-finding__text">
                      {O.texts[n.code]}
                      {n.keys.length > 0 && ` ${O.keys} `}
                      {n.keys.map((k, i) => (
                        <span key={k}>
                          {i > 0 && ", "}
                          <code>{k}</code>
                        </span>
                      ))}
                    </span>
                    {n.files.length === 1 ? (
                      <span className="okf-finding__place">{fileLink(n.files[0])}</span>
                    ) : (
                      <details className="okf-finding__place">
                        <summary className="okf-findings__summary">
                          {format(O.files, { n: n.files.length })}
                        </summary>
                        <ul>
                          {n.files.map((f) => (
                            <li key={f}>{fileLink(f)}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}

/** A bundle in the table of `FindingSummary`. */
export type FindingSummaryRow = {
  key: string;
  title: ReactNode;
  /** The address of the findings of the bundle. */
  href: string;
  counts: Record<Severity, number>;
};

/**
 * The bundles that have findings as a table: the title, which leads to the
 * findings of the bundle, and the count per severity. It stands where an
 * application names the findings without listing them.
 */
export function FindingSummary({ rows, t }: { rows: FindingSummaryRow[]; t: OkfLabels }) {
  const some = rows.filter((r) => SEVERITIES.some((s) => r.counts[s] > 0));
  if (some.length === 0) return <p className="okf-findings__none">{t.findings.none}</p>;
  return (
    <table className="okf-finding-summary">
      <thead>
        <tr>
          <th scope="col">{t.findings.bundle}</th>
          {SEVERITIES.map((s) => (
            <th key={s} scope="col" className="okf-finding-summary__number">
              {t.findings.severities[s]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {some.map((r) => (
          <tr key={r.key} data-bundle={r.key}>
            <th scope="row">
              <a href={r.href}>{r.title}</a>
            </th>
            {SEVERITIES.map((s) => (
              <td
                key={s}
                className="okf-finding-summary__number"
                data-severity={r.counts[s] > 0 ? s : undefined}
              >
                {r.counts[s]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
