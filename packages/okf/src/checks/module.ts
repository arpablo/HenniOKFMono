import type { FileList, PageKind } from "../bundle.ts";
import type { CheckedVersion } from "../check-version.ts";
import type { ExtensionSet } from "../extensions.ts";
import type { FindingCode, LocalFinding } from "../findings.ts";
import type { BodyFacts, Located } from "../markdown.ts";
import type { BundleFiles, LinkDecision, Resolved } from "../resolve.ts";
import type { RuleModule } from "../rules/module.ts";

/**
 * What the check of a module of rules is: a function that looks at a bundle
 * that was read and reports where it breaks the rules of its module. It
 * changes nothing and never throws for the content of a bundle.
 *
 * The checks stand apart from the rules (`rules/`), since the rules with
 * their labels reach the browser and the checks need the parser.
 */

/** A page as a check sees it. */
export type CheckedPage = {
  file: string;
  kind: PageKind;
  title: string;
  /** The front matter as a mapping; null without a readable one and for a reserved file below the root. */
  frontMatter: Record<string, unknown> | null;
  /** Whether the file begins with front matter, readable or not. */
  hasFrontMatter: boolean;
  body: string;
  /** The line of the file on which the body starts. */
  bodyLine: number;
  facts: BodyFacts;
  /** The links of the text, with where each leads and how it is shown. */
  links: (Located & { decision: LinkDecision })[];
  /** The images of the text, with what each address is. */
  images: (Located & { target: Resolved })[];
  /** The footnotes of a concept and the source each joins. */
  citations: { label: string; source: string | null }[];
  /** The page that the OKF key `superseded_by` resolves to, if any. */
  supersededBy: string | null;
};

/** A bundle as a check sees it. */
export type BundleView = {
  /** Every path of the bundle, also of files that were not read. */
  list: FileList;
  /** The files links are resolved against. */
  files: BundleFiles;
  /** The front matter of the root `index.md`. */
  root: Record<string, unknown> | null;
  /** The version of OKF the bundle is checked against. */
  version: CheckedVersion;
  /** The extensions that are on. */
  extensions: ExtensionSet;
  pages: readonly CheckedPage[];
};

/** The codes of a module. */
export type CodesOf<M extends RuleModule> = M["rules"][number]["code"] & FindingCode;

export type Report<C extends FindingCode = FindingCode> = (
  code: C,
  file: string | null,
  text: string,
  line?: number | null,
) => void;

/** A module of rules with its check. */
export type CheckModule = {
  rules: RuleModule;
  /** The codes of other modules it reports as well. */
  also: readonly FindingCode[];
  /** Reports the findings; what it gives back is kept in `ReadBundle.parts` under its extension. */
  check(bundle: BundleView, report: Report): unknown;
};

/** Joins rules and their check; TypeScript lets the check report only these codes. */
export function checkModule<M extends RuleModule, A extends FindingCode = never>(
  rules: M,
  check: (bundle: BundleView, report: Report<CodesOf<M> | A>) => unknown,
  also: readonly A[] = [],
): CheckModule {
  return { rules, also, check };
}

/** Passes on what a reader of an extension found. */
export function reportAll<C extends FindingCode>(
  report: Report<C>,
  findings: readonly LocalFinding<C>[],
): void {
  for (const f of findings) report(f.code, f.file, f.text, f.line);
}

/**
 * Runs the checks whose extension is on, one after the other, and gives
 * their findings and what each gave back, by its extension.
 */
export function runChecks(
  modules: readonly CheckModule[],
  bundle: BundleView,
): { findings: LocalFinding[]; parts: Partial<Record<string, unknown>> } {
  const findings: LocalFinding[] = [];
  const parts: Partial<Record<string, unknown>> = {};
  for (const { rules, check } of modules) {
    if (rules.extension && !bundle.extensions.has(rules.extension)) continue;
    const data = check(bundle, (code, file, text, line) =>
      findings.push({ code, file, line: line ?? null, text }),
    );
    if (rules.extension) parts[rules.extension] = data;
  }
  return { findings, parts };
}
