import { extensionType } from "./extension-types.ts";
import type { LocalFinding } from "./findings.ts";
import { SEVERITIES, type Severity } from "./rules/module.ts";
import { type TermKind, termKey } from "./vocabulary.ts";

/**
 * Rules a bundle states itself: a concept of the type `OKF-Rule` says in the
 * block `x-okf-rule` which concepts it is about (`for`) and what they need
 * (`require`). Its title is the name of the finding, its description the
 * text. Such a rule describes what holds and runs no code.
 *
 * Nothing is guessed: a block with a key or a value this module does not know
 * is not applied at all, and its page gets the finding `rule-invalid`.
 *
 * Pure: it looks only at what it is given. Which rules count for which bundle
 * is decided by whoever reads several (`rule-pages` of `@okfmono/okf-index`).
 */

export const RULE_KEY = "x-okf-rule";

/** One thing a concept needs. */
export type RuleCondition =
  | {
      /** A key of the front matter; a dot leads into a mapping, such as `generated.by`. */
      field: string;
      /** The least number of entries; 1 unless the rule says otherwise. */
      min: number;
      max: number | null;
      /** The values an entry may have; null for any. */
      oneOf: string[] | null;
    }
  | {
      /** The type of a concept of the bundle the page links to at least once. */
      linksTo: string;
    };

/** A rule as its page states it. */
export type RuleBlock = {
  severity: Severity;
  /** What the concepts have in common; every part that is not null holds. */
  for: { type: string | null; tag: string | null; folder: string | null };
  require: RuleCondition[];
};

type Mapping = Record<string, unknown>;

const isMapping = (v: unknown): v is Mapping =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isScalar = (v: unknown): v is string | number | boolean =>
  (typeof v === "string" && v.trim() !== "") || typeof v === "number" || typeof v === "boolean";
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const text = (v: string | number | boolean) => String(v).trim();
/** A folder without the slashes around it. */
const folderOf = (v: string) => v.replace(/^(\.?\/)+|\/+$/g, "");

/** Reads the block `x-okf-rule`: the rule, or what keeps it from being applied. */
export function readRule(
  value: unknown,
): { rule: RuleBlock; problems: [] } | { rule: null; problems: string[] } {
  if (!isMapping(value)) {
    return { rule: null, problems: [`${RULE_KEY} is missing or no mapping.`] };
  }
  const problems: string[] = [];
  const known = (at: string, data: Mapping, keys: readonly string[]) => {
    for (const key of Object.keys(data)) {
      if (!keys.includes(key)) {
        problems.push(
          `${at} has the unknown key ${JSON.stringify(key)}; it knows ${keys.join(", ")}.`,
        );
      }
    }
  };
  known(RULE_KEY, value, ["severity", "for", "require"]);

  const severity = SEVERITIES.find((s) => s === value.severity);
  if (!severity) problems.push(`severity is one of ${SEVERITIES.join(", ")}.`);

  const about: RuleBlock["for"] = { type: null, tag: null, folder: null };
  if (value.for !== undefined) {
    if (!isMapping(value.for) || Object.keys(value.for).length === 0) {
      problems.push("for is a mapping with type, tag or folder.");
    } else {
      known("for", value.for, ["type", "tag", "folder"]);
      for (const key of ["type", "tag", "folder"] as const) {
        const raw = value.for[key];
        if (raw === undefined) continue;
        const name = isScalar(raw) ? (key === "folder" ? folderOf(text(raw)) : text(raw)) : "";
        if (name) about[key] = name;
        else problems.push(`for.${key} names one ${key}.`);
      }
    }
  }

  const conditions: RuleCondition[] = [];
  if (!Array.isArray(value.require) || value.require.length === 0) {
    problems.push("require is a list with at least one condition.");
  } else {
    value.require.forEach((raw: unknown, i) => {
      const at = `require[${i + 1}]`;
      if (!isMapping(raw) || "field" in raw === "links-to" in raw) {
        problems.push(`${at} has either field or links-to.`);
        return;
      }
      if ("links-to" in raw) {
        known(at, raw, ["links-to"]);
        if (isScalar(raw["links-to"])) conditions.push({ linksTo: text(raw["links-to"]) });
        else problems.push(`${at}.links-to names one type.`);
        return;
      }
      known(at, raw, ["field", "min", "max", "one-of"]);
      const { field, min = 1, max = null, "one-of": values = null } = raw;
      if (!isScalar(field)) problems.push(`${at}.field names one key of the front matter.`);
      if (!isCount(min)) problems.push(`${at}.min is a whole number from 0.`);
      if (max !== null && !isCount(max)) problems.push(`${at}.max is a whole number from 0.`);
      if (isCount(min) && isCount(max) && max < min) {
        problems.push(
          `${at}.max is less than min${raw.min === undefined ? ", which is 1 unless it is given" : ""}.`,
        );
      }
      const oneOf =
        Array.isArray(values) && values.length > 0 && values.every(isScalar)
          ? values.map(text)
          : null;
      if (values !== null && !oneOf) problems.push(`${at}.one-of is a list of values.`);
      if (isScalar(field) && isCount(min)) {
        conditions.push({ field: text(field), min, max: isCount(max) ? max : null, oneOf });
      }
    });
  }
  return severity && problems.length === 0
    ? { rule: { severity, for: about, require: conditions }, problems: [] }
    : { rule: null, problems };
}

/** What the reader needs of a page. */
export type RulePageInput = {
  file: string;
  kind: "concept" | "index" | "log" | "other";
  frontMatter: Record<string, unknown> | null;
};

/** The findings of the pages of a bundle that state a rule: what keeps each from being applied. */
export function checkRulePages(
  pages: readonly RulePageInput[],
): LocalFinding<"rule-invalid">[] {
  return pages.flatMap((page) => {
    if (page.kind !== "concept" || extensionType(page.frontMatter?.type) !== "rule") return [];
    const { problems } = readRule(page.frontMatter?.[RULE_KEY]);
    return problems.length === 0
      ? []
      : [
          {
            code: "rule-invalid" as const,
            file: page.file,
            line: null,
            text: `The rule is not applied. ${problems.join(" ")}`,
          },
        ];
  });
}

/** A concept as a rule looks at it. */
export type RuledPage = {
  file: string;
  type: string | null;
  tags: readonly string[];
  frontMatter: Record<string, unknown> | null;
  /** The types of the concepts of its bundle it links to. */
  linkedTypes: readonly string[];
};

/** The name that stands for a type or tag, for a bundle with a vocabulary. */
export type NameOf = (kind: TermKind, raw: string) => string;

/** Whether a value says something: no null, no blank text, no empty list or mapping. */
const isFilled = (v: unknown): boolean =>
  Array.isArray(v)
    ? v.some(isFilled)
    : isMapping(v)
      ? Object.keys(v).length > 0
      : v !== null && v !== undefined && String(v).trim() !== "";

/**
 * The entries of a field: each of a list, a single value as one. The name is
 * taken as a key first and then, at its dots, as a path; a list on the way
 * gives the entries of every item.
 */
export function fieldEntries(data: unknown, field: string): unknown[] {
  if (Array.isArray(data)) return data.flatMap((item) => fieldEntries(item, field));
  if (!isMapping(data)) return [];
  if (Object.hasOwn(data, field)) {
    const value = data[field];
    return (Array.isArray(value) ? value : [value]).filter(isFilled);
  }
  const dot = field.indexOf(".");
  if (dot < 0 || !Object.hasOwn(data, field.slice(0, dot))) return [];
  return fieldEntries(data[field.slice(0, dot)], field.slice(dot + 1));
}

/** A condition in the words of the block, for the text of a finding. */
function conditionText(c: RuleCondition): string {
  if ("linksTo" in c) return `links-to: ${c.linksTo}`;
  return [
    `field: ${c.field}`,
    // A field without a number needs a value, which needs no words.
    ...(c.min !== 1 || c.max !== null ? [`min: ${c.min}`] : []),
    ...(c.max !== null ? [`max: ${c.max}`] : []),
    ...(c.oneOf ? [`one-of: [${c.oneOf.join(", ")}]`] : []),
  ].join(", ");
}

/** Whether a rule is about a concept. */
export function ruleConcerns(
  rule: RuleBlock,
  page: Pick<RuledPage, "file" | "type" | "tags">,
  nameOf: NameOf = (_, raw) => raw,
): boolean {
  const same = (kind: TermKind, a: string, b: string) =>
    termKey(nameOf(kind, a)) === termKey(nameOf(kind, b));
  const { type, tag, folder } = rule.for;
  return (
    (type === null || (page.type !== null && same("type", page.type, type))) &&
    (tag === null || page.tags.some((t) => same("tag", t, tag))) &&
    (folder === null || page.file.startsWith(`${folder}/`))
  );
}

/** The conditions of a rule a concept does not meet, in the words of its block. */
export function unmetConditions(
  rule: RuleBlock,
  page: RuledPage,
  nameOf: NameOf = (_, raw) => raw,
): string[] {
  const type = (raw: string) => termKey(nameOf("type", raw));
  return rule.require
    .filter((c) => {
      if ("linksTo" in c) return !page.linkedTypes.some((t) => type(t) === type(c.linksTo));
      const entries = fieldEntries(page.frontMatter, c.field);
      return (
        entries.length < c.min ||
        (c.max !== null && entries.length > c.max) ||
        (c.oneOf !== null && !entries.every((e) => isScalar(e) && c.oneOf!.includes(text(e))))
      );
    })
    .map(conditionText);
}
