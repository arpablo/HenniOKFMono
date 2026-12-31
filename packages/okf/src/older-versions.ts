import type { CheckedVersion } from "./check-version.ts";
import type { Finding } from "./findings.ts";

/**
 * A bundle held against the earlier versions of OKF: what a reader that
 * knows only 0.1 or 0.2 finds against its rules, and what it reads otherwise
 * than meant. A bundle that follows OKF 0.3 may well have such notes, and
 * none of them is a finding: they decide no conformance and count nowhere.
 *
 * Only what 0.3 allows is named. What breaks 0.3 as well stands among the
 * findings. A bundle is not held against a version later than the one it
 * declares, nor against the one its findings are about (`check-version.ts`);
 * without a known version it is held against both. The rules are
 * those of the texts of 0.1 and 0.2, read strictly.
 */

export const OLDER_VERSIONS = ["0.2", "0.1"] as const;
export type OlderVersion = (typeof OLDER_VERSIONS)[number];

/**
 * - `root-keys`: the root `index.md` has keys beside `okf_version`.
 * - `no-concept`: a `.md` file without front matter or `type`.
 * - `date-only`: a timestamp without a time and an offset.
 * - `earlier-review`: a review before the last change still gives the trust tier.
 * - `last-change`: `generated.at` without `timestamp`, the only date 0.1 knows.
 * - `later-keys`: keys of a concept that a later version brought.
 */
export const OLDER_CODES = [
  "root-keys",
  "no-concept",
  "date-only",
  "earlier-review",
  "last-change",
  "later-keys",
] as const;
export type OlderCode = (typeof OLDER_CODES)[number];

export type OlderNote = {
  version: OlderVersion;
  code: OlderCode;
  /** Whether it breaks a rule of that version, or is only read otherwise. */
  breaks: boolean;
  /** The section of the text of that version. */
  rule: string;
  /** The keys it concerns, in the order of the text of OKF. */
  keys: string[];
  /** The files it concerns, relative to the bundle root, sorted. */
  files: string[];
};

/** What the check needs of a page. */
export type OlderPage = {
  file: string;
  concept: boolean;
  frontMatter: Record<string, unknown> | null;
};

/** The keys of a concept that 0.2 brought. */
const KEYS_OF_02 = [
  "sources",
  "usage_window",
  "generated",
  "verified",
  "status",
  "stale_after",
  "runtime",
  "parameters",
  "computation",
  "executor",
  "attester",
];
/** The key of a concept that 0.3 brought. */
const KEYS_OF_03 = ["superseded_by"];

/** A null value, an empty string and an empty list are the same as an absent key (§11.2). */
const present = (value: unknown) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  !(Array.isArray(value) && value.length === 0);

/** The earlier versions a bundle is held against: up to the one it declares, below the one it is checked against. */
export function olderVersionsFor(
  declared: string | null,
  checked: CheckedVersion = "0.3",
): OlderVersion[] {
  return OLDER_VERSIONS.filter((v) => v < checked && !(declared === "0.1" && v === "0.2"));
}

/** What a reader of an earlier version finds in a bundle, the latest version first. */
export function olderNotes(bundle: {
  okfVersion: string | null;
  /** The version its findings are about; 0.3 by default. */
  checked?: CheckedVersion;
  /** The front matter of the root `index.md`. */
  root: Record<string, unknown> | null;
  pages: readonly OlderPage[];
  /** The findings of the bundle. */
  findings: readonly Pick<Finding, "code" | "file">[];
}): OlderNote[] {
  const notes: OlderNote[] = [];
  const add = (note: OlderNote) => {
    if (note.files.length > 0) notes.push({ ...note, files: [...new Set(note.files)].sort() });
  };
  const filesWith = (...codes: Finding["code"][]) =>
    bundle.findings.flatMap((f) => (codes.includes(f.code) && f.file !== null ? [f.file] : []));
  const concepts = bundle.pages.filter((p) => p.concept);
  const rootKeys = Object.keys(bundle.root ?? {}).filter((k) => k !== "okf_version");

  for (const version of olderVersionsFor(bundle.okfVersion, bundle.checked)) {
    const first = version === "0.1";
    add({
      version,
      code: "root-keys",
      breaks: true,
      rule: first ? "§9(3), §11" : "§8, §11(3)",
      keys: rootKeys,
      files: rootKeys.length > 0 ? ["index.md"] : [],
    });
    add({
      version,
      code: "no-concept",
      breaks: true,
      rule: first ? "§9(1), §9(2)" : "§11(1), §11(2)",
      keys: [],
      files: filesWith("not-a-concept", "type-required"),
    });
    if (first) {
      add({
        version,
        code: "last-change",
        breaks: false,
        rule: "§4.1",
        keys: ["generated.at"],
        files: concepts
          .filter(({ frontMatter: d }) => {
            const generated = d?.generated;
            return (
              !!generated &&
              typeof generated === "object" &&
              present((generated as Record<string, unknown>).at) &&
              !present(d?.timestamp)
            );
          })
          .map((p) => p.file),
      });
    } else {
      add({
        version,
        code: "date-only",
        breaks: true,
        rule: "§5",
        keys: [],
        files: filesWith("timestamp-date-only"),
      });
      add({
        version,
        code: "earlier-review",
        breaks: false,
        rule: "§5.3",
        keys: ["verified"],
        files: filesWith("verification-outdated"),
      });
    }
    const later = first ? [...KEYS_OF_02, ...KEYS_OF_03] : KEYS_OF_03;
    const using = concepts.filter((p) => later.some((k) => present(p.frontMatter?.[k])));
    add({
      version,
      code: "later-keys",
      breaks: false,
      rule: "§4.1",
      keys: later.filter((k) => using.some((p) => present(p.frontMatter?.[k]))),
      files: using.map((p) => p.file),
    });
  }
  return notes;
}
