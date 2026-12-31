import { isAbsent, type ConceptMetadata, type SourceEntry } from "./metadata.ts";
import { computeStaleness, computeTrust } from "./trust.ts";

/**
 * How complete the optional statements of a bundle are, in three parts that
 * stand side by side: whether its concepts are described, reviewed and
 * sourced. Only keys that OKF 0.3 defines are read, and a gap is no finding,
 * since every one of these keys is optional. The parts are no ladder and give no
 * grade: a bundle can be reviewed throughout and name no source.
 *
 * Computed when it is shown, with `now`: a review date that passes opens a
 * gap without a new reading. Deprecated concepts are left out, since
 * they are kept only for links and history (§5.4).
 */

/**
 * - `described`: title, description, and who made the content and when.
 * - `reviewed`: a review that counts for the present text and is not overdue.
 * - `sourced`: at least one source.
 */
export const COVERAGE_PARTS = ["described", "reviewed", "sourced"] as const;
export type CoveragePart = (typeof COVERAGE_PARTS)[number];

/** What a concept can lack, each with its part and the key of OKF. */
export const COVERAGE_GAPS = {
  title: { part: "described", key: "title", rule: "§4.1" },
  description: { part: "described", key: "description", rule: "§4.1" },
  author: { part: "described", key: "generated.by", rule: "§5.2" },
  date: { part: "described", key: "generated.at", rule: "§5.2" },
  "no-review": { part: "reviewed", key: "verified", rule: "§5.2" },
  "review-outdated": { part: "reviewed", key: "verified", rule: "§5.3" },
  "review-due": { part: "reviewed", key: "stale_after", rule: "§5.5" },
  "no-source": { part: "sourced", key: "sources", rule: "§5.1" },
} as const satisfies Record<string, { part: CoveragePart; key: string; rule: string }>;
export type CoverageGap = keyof typeof COVERAGE_GAPS;
const GAPS = Object.keys(COVERAGE_GAPS) as CoverageGap[];

/** What the computation needs of a concept. */
export type CoverageConcept = Pick<
  ConceptMetadata,
  "generated" | "verified" | "status" | "staleAfter"
> & {
  file: string;
  /** The raw front matter: a title the reader derived from the file name is none. */
  frontMatter: Record<string, unknown> | null;
  /** "Last changed", also from the `timestamp` of an earlier version. */
  lastChanged: unknown;
  sources: readonly SourceEntry[];
};

export type CoverageOfPart = {
  part: CoveragePart;
  /** The concepts without a gap in this part. */
  complete: number;
  /** Each gap that occurs, with its files, sorted. A file can stand under several. */
  gaps: { gap: CoverageGap; files: string[] }[];
};

export type Coverage = {
  /** The concepts that count. */
  concepts: number;
  /** The deprecated concepts, which are left out. */
  deprecated: number;
  parts: CoverageOfPart[];
};

/** What a concept lacks at an instant. */
export function coverageGaps(c: CoverageConcept, now: Date): CoverageGap[] {
  const gaps: CoverageGap[] = [];
  if (isAbsent(c.frontMatter?.title)) gaps.push("title");
  if (isAbsent(c.frontMatter?.description)) gaps.push("description");
  if (!c.generated) gaps.push("author");
  if (!c.lastChanged) gaps.push("date");
  const trust = computeTrust(c);
  if (trust.latest === null) gaps.push("no-review");
  else if (trust.tier === "unverified") gaps.push("review-outdated");
  const staleness = computeStaleness(c.staleAfter, now).state;
  if (staleness === "stale" || staleness === "malformed") gaps.push("review-due");
  if (c.sources.length === 0) gaps.push("no-source");
  return gaps;
}

/** The coverage of a bundle from its concepts. */
export function coverageOf(concepts: readonly CoverageConcept[], now: Date): Coverage {
  const counted = concepts.filter((c) => c.status.effective !== "deprecated");
  const lacking = counted.map((c) => ({ file: c.file, gaps: coverageGaps(c, now) }));
  return {
    concepts: counted.length,
    deprecated: concepts.length - counted.length,
    parts: COVERAGE_PARTS.map((part) => ({
      part,
      complete: lacking.filter((l) => !l.gaps.some((g) => COVERAGE_GAPS[g].part === part))
        .length,
      gaps: GAPS.filter((gap) => COVERAGE_GAPS[gap].part === part)
        .map((gap) => ({
          gap,
          files: lacking
            .filter((l) => l.gaps.includes(gap))
            .map((l) => l.file)
            .sort(),
        }))
        .filter((g) => g.files.length > 0),
    })),
  };
}

/** A share in whole percent, rounded down, so that 100 means every concept. */
export function percentOf(complete: number, all: number): number {
  return all === 0 ? 0 : Math.floor((100 * complete) / all);
}
