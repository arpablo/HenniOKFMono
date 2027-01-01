import path from "node:path";
import {
  type Finding,
  SEVERITIES,
  type Severity,
  countBySeverity,
  isFindingCode,
  isOwnCode,
} from "@okfmono/okf/findings";
import { type Coverage, coverageOf } from "@okfmono/okf/coverage";
import { type OlderNote, olderNotes } from "@okfmono/okf/older-versions";
import {
  type BundleRow,
  conceptFields,
  listFindings,
  listPages,
} from "@okfmono/okf-index/read";
import { bundleFindings } from "@okfmono/okf-index/findings";
import type { FindingFilterValue, FindingSummaryRow } from "@okfmono/okf-react/findings";
import { findingsAddress } from "./addresses";
import type { LibraryState as Library } from "./library";

/**
 * The findings as the application shows them: per bundle, with the `stale`
 * of now, and without the paths of the server, since every reader of a
 * bundle sees them.
 */

/**
 * Takes the places on the server out of a text: the library file keeps its
 * name, the directories of the library, of the data and of the seed go.
 */
export function pathHider(config: Library["config"]): (text: string) => string {
  const base = path.dirname(config.file);
  // The paths of the seed were made absolute against its directory.
  const seedOf = config.seed ?? config.bundle;
  const seedBase = seedOf ? path.dirname(seedOf) + path.sep : null;
  return (text) => {
    const shorter = text
      .replaceAll(config.file, path.basename(config.file))
      .replaceAll(base + path.sep, "")
      .replaceAll(config.data + path.sep, "");
    return seedBase ? shorter.replaceAll(seedBase, "") : shorter;
  };
}

/** The findings of one bundle, now, without the paths of the server. */
export function findingsOfBundle(library: Library, slug: string, now = new Date()): Finding[] {
  const hide = pathHider(library.config);
  return bundleFindings(slug, now).map((f) => ({ ...f, text: hide(f.text) }));
}

/** The rows of the table that leads to the findings of each bundle, in the order of the library. */
export function findingRows(library: Library, now = new Date()): FindingSummaryRow[] {
  return library.bundles.map((b) => ({
    key: b.slug,
    title: b.title,
    href: findingsAddress(b.slug),
    counts: countBySeverity(bundleFindings(b.slug, now)),
  }));
}

/**
 * What a reader of an earlier version of OKF would find in a bundle, from
 * the index: nothing is stored, so switching the feature `older-versions`
 * reads no bundle again.
 */
export function olderNotesOf(bundle: BundleRow): OlderNote[] {
  return olderNotes({
    okfVersion: bundle.okfVersion,
    checked: bundle.checkedVersion,
    root: bundle.frontMatter,
    pages: listPages(bundle.slug).map((p) => ({
      file: p.file,
      concept: p.kind === "concept",
      frontMatter: p.frontMatter,
    })),
    findings: listFindings(bundle.slug),
  });
}

/**
 * How complete the optional statements of a bundle are, now, from the index:
 * nothing is stored, since a review date can pass between two readings.
 */
export function coverageOfBundle(slug: string, now = new Date()): Coverage {
  return coverageOf(
    listPages(slug, "concept").map((p) => ({
      ...conceptFields(p),
      file: p.file,
      frontMatter: p.frontMatter,
      lastChanged: p.lastChanged,
      sources: p.sources,
    })),
    now,
  );
}

/** The filter of the page of findings from its query; an unknown value chooses nothing. */
export function findingFilter(
  query: Record<string, string | string[] | undefined>,
): FindingFilterValue {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const severity = one(query.severity);
  const code = one(query.code);
  return {
    severity: SEVERITIES.find((s): s is Severity => s === severity) ?? null,
    code: code && (isFindingCode(code) || isOwnCode(code)) ? code : null,
  };
}
