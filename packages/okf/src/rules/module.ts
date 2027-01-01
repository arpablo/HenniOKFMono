import type { CheckedVersion } from "../check-version.ts";
import type { ExtensionId } from "../extensions.ts";

/**
 * What a rule is. A rule says what a finding with its code means; a module
 * holds the rules of one topic and says when they are checked. Everything
 * about a rule but its check stands here, its labels too, so that a new rule
 * needs no other list.
 */

export const SEVERITIES = ["error", "warning", "info"] as const;
export type Severity = (typeof SEVERITIES)[number];

export type Rule = {
  /** The code of its findings: English, lowercase with hyphens. */
  code: string;
  severity: Severity;
  /** The rule of OKF v0.3, or of the version the text names, or "application" for the application's own codes. */
  source: string;
  /** Whether it decides conformance with the version of OKF the bundle is checked against. */
  conformance?: true;
  /** The versions of OKF that have the rule; every version without it. */
  versions?: readonly CheckedVersion[];
  /** The code in whose place it stands under its versions. */
  replaces?: string;
  /** What a reader sees as the name of the finding. */
  label: { en: string; de: string };
};

/**
 * When the rules of a module are checked:
 *
 * - `reading`: while the reader takes a page apart; it reports itself what it
 *   does not understand.
 * - `bundle`: when the pages of a bundle are read.
 * - `library`: when every bundle is read.
 * - `now`: whenever the findings are shown, since the result depends on the time.
 * - `source`: while the sources of a library are fetched.
 */
export const RULE_TIMES = ["reading", "bundle", "library", "now", "source"] as const;
export type RuleTime = (typeof RULE_TIMES)[number];

export type RuleModule = {
  id: string;
  at: RuleTime;
  /** The extension the rules belong to; they are checked only while it is on. */
  extension?: ExtensionId;
  rules: readonly Rule[];
};
