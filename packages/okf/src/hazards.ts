import { extensionType } from "./extension-types.ts";
import type { LocalFinding } from "./findings.ts";
import type { hazardsRules } from "./rules/hazards.ts";
import { resolve, type BundleFiles } from "./resolve.ts";

/**
 * Hazards: a concept with the type `OKF-Hazard` is a safety message, a page
 * of its own that says what danger there is, what follows from it and how to
 * avoid it. Its block `x-okf-hazard` gives the level, after ANSI Z535 and
 * ISO 3864, and may name two images and the standard of its symbols. The
 * title of the page names the kind of the hazard, and its body is the
 * message. Nothing is rejected: a hazard without a level becomes a finding
 * `hazard-...` and stays readable. No profile is needed.
 *
 * A manual may also write a safety message into its text, as a fenced block
 * of the language `warning` (`readWarningBlock()`).
 * Pure: it looks only at what it is given.
 */

/** The codes of its findings. */
export type HazardCode = (typeof hazardsRules)["rules"][number]["code"];

export const HAZARD_KEY = "x-okf-hazard";

/** The levels, the gravest first. `notice` is damage to things, not to people. */
export const HAZARD_LEVELS = ["danger", "warning", "caution", "notice"] as const;

export type HazardLevel = (typeof HAZARD_LEVELS)[number];

export function isHazardLevel(value: unknown): value is HazardLevel {
  return HAZARD_LEVELS.includes(value as HazardLevel);
}

/** The level of a value as written, without regard to case, or null. */
export function hazardLevel(value: unknown): HazardLevel | null {
  if (typeof value !== "string") return null;
  const level = value.trim().toLowerCase();
  return isHazardLevel(level) ? level : null;
}

/** The place of a level among the levels: 0 for the gravest; an unknown one comes last. */
export function hazardRank(level: HazardLevel | null): number {
  return level ? HAZARD_LEVELS.indexOf(level) : HAZARD_LEVELS.length;
}

const KEYS = ["level", "sign", "symbol", "standard"];

export type BundleHazard = {
  file: string;
  /** The level; null when the page states none that is known. */
  level: HazardLevel | null;
  /** The safety alert sign, a file of the bundle, or null. */
  sign: string | null;
  /** The symbol of the kind of hazard, a file of the bundle, or null. */
  symbol: string | null;
  /** The standard the symbols follow, as written, or null. */
  standard: string | null;
};

/** What the reader needs of a page. */
export type HazardPageInput = {
  file: string;
  kind: "concept" | "index" | "log" | "other";
  frontMatter: Record<string, unknown> | null;
};

const isMapping = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Reads the hazards of a bundle: every concept of the type `OKF-Hazard`. */
export function readHazards(
  pages: readonly HazardPageInput[],
  files: BundleFiles,
): { hazards: BundleHazard[]; findings: LocalFinding<HazardCode>[] } {
  const findings: LocalFinding<HazardCode>[] = [];
  const report = (code: HazardCode, file: string, text: string) =>
    findings.push({ code, file, line: null, text });
  const hazards: BundleHazard[] = [];
  for (const page of pages) {
    if (page.kind !== "concept" || extensionType(page.frontMatter?.type) !== "hazard") continue;
    const raw = page.frontMatter?.[HAZARD_KEY];
    const block = isMapping(raw) ? raw : {};
    if (raw !== undefined && raw !== null && !isMapping(raw)) {
      report("hazard-block", page.file, `${HAZARD_KEY} is no mapping; it is not read.`);
    }
    for (const key of Object.keys(block)) {
      if (!KEYS.includes(key)) {
        report("hazard-block", page.file, `${HAZARD_KEY}.${key} is not a key of a hazard.`);
      }
    }
    const level = hazardLevel(block.level);
    if (!level) {
      report(
        "hazard-level",
        page.file,
        block.level === undefined || block.level === null
          ? `The hazard states no level in ${HAZARD_KEY}.level.`
          : `The level ${JSON.stringify(block.level)} is none of ${HAZARD_LEVELS.join(", ")}.`,
      );
    }
    const image = (key: "sign" | "symbol"): string | null => {
      const value = block[key];
      if (value === undefined || value === null) return null;
      const r = typeof value === "string" ? resolve(page.file, value, files) : null;
      if (r?.kind === "asset") return r.file;
      report(
        "hazard-image",
        page.file,
        `${HAZARD_KEY}.${key} leads to no file of the bundle: ${JSON.stringify(value)}.`,
      );
      return null;
    };
    hazards.push({
      file: page.file,
      level,
      sign: image("sign"),
      symbol: image("symbol"),
      standard:
        typeof block.standard === "string" && block.standard.trim()
          ? block.standard.trim()
          : null,
    });
  }
  return { hazards, findings };
}

/** The language of a fenced block that holds a safety message. */
export const WARNING_BLOCK = "warning";

/** A safety message written into the text of a page. */
export type WarningBlock = {
  level: HazardLevel | null;
  /** Whether the block states the level `environment`: harm to nature, not to people. */
  environment: boolean;
  /** The signal word as the author wrote it, or null. */
  signal: string | null;
  title: string | null;
  /** The images as written, relative to the page. */
  sign: string | null;
  symbol: string | null;
  standard: string | null;
  /** The message, Markdown. */
  body: string;
};

const FIELD = /^([a-z][a-z0-9_-]*):[ \t]*(.*)$/i;

/**
 * Reads the content of a fenced block of the language `warning`: lines
 * `key: value` up to the first empty line, then the message. A block that
 * begins with no such line is all message.
 */
export function readWarningBlock(value: string): WarningBlock {
  const lines = value.replace(/\r\n?/g, "\n").split("\n");
  const fields = new Map<string, string>();
  let at = 0;
  while (at < lines.length) {
    const m = FIELD.exec(lines[at]);
    if (!m) break;
    fields.set(m[1].toLowerCase(), m[2].trim());
    at++;
  }
  // The fields end at an empty line; without one the block has no fields.
  if (at < lines.length && lines[at].trim() !== "") {
    fields.clear();
    at = 0;
  }
  const text = (key: string) => fields.get(key) || null;
  return {
    level: hazardLevel(fields.get("level")),
    environment: fields.get("level")?.trim().toLowerCase() === "environment",
    signal: text("signal"),
    title: text("title"),
    sign: text("sign"),
    symbol: text("symbol"),
    standard: text("standard"),
    body: lines.slice(at).join("\n").trim(),
  };
}
