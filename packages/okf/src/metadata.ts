import type { LocalFinding } from "./findings.ts";
import { type Actor, parseActor } from "./actor.ts";
import type { FencedBlock } from "./markdown.ts";
import { type BundleFiles, type PathField, resolve, toPathField } from "./resolve.ts";
import { type Timestamp, parseTimestamp, rawText } from "./timestamp.ts";

/**
 * The metadata model: the front matter
 * of a concept as normalized values. The raw mapping is kept beside it; this
 * module never throws and reports what it cannot read as findings. The rules
 * of OKF §11.2 apply to every key the standard defines:
 *
 * 1. Absent, null, empty string and empty list are the same.
 * 2. One item is a list of one for `tags`, `sources`, `verified`, `parameters`;
 *    a scalar `tags` is one tag and is never split at commas.
 * 3. An entry without its required key is ignored (`entry-incomplete`).
 * 4. A value outside its vocabulary is kept raw (`value-unknown`).
 * 5. Unknown keys are kept at every level.
 * 6. A wrong shape counts as absent for that key (`entry-incomplete`).
 *
 * Trust tier and staleness are not computed here: they depend on the time and
 * are computed when a page is shown (`./trust`).
 */

/** The keys the standard defines for a concept. */
export const STANDARD_KEYS: readonly string[] = [
  "type",
  "title",
  "description",
  "resource",
  "tags",
  "sources",
  "usage_window",
  "generated",
  "verified",
  "status",
  "superseded_by",
  "stale_after",
  "runtime",
  "parameters",
  "computation",
  "executor",
  "attester",
];

/** The legacy key of v0.1, known in bundles of 0.2 and earlier (Appendix B.1). */
export const LEGACY_KEY = "timestamp";

/** The keys of the bundle-root `index.md`. */
export const ROOT_KEYS: readonly string[] = ["okf_version", "title", "description", "license"];

/** The known keys inside the mappings the standard defines. */
const NESTED_KEYS = {
  source: ["id", "resource", "title", "author", "usage_count", "last_modified", "usage_window"],
  window: ["from", "to"],
  event: ["by", "at"],
  parameter: ["name", "type", "required"],
  executor: ["resource", "receipt"],
  attester: ["resource"],
} as const;

export const STATUS_VALUES = ["draft", "stable", "deprecated"] as const;
export type EffectiveStatus = (typeof STATUS_VALUES)[number] | "unknown";

/** The type of an Attested Computation, matched exactly. */
export const ATTESTED_COMPUTATION = "Attested Computation";

export type UsageWindow = { from: Timestamp; to: Timestamp };

export type SourceEntry = {
  /** The position in the file, 1-based. */
  n: number;
  id: string | null;
  /** Whether footnotes join this entry: false for a second entry with the same id. */
  joinable: boolean;
  /** The anchor of its row in the sources panel: `source-<id>` or `source-<n>`. */
  anchor: string;
  title: string | null;
  /** The label: the title, else the resource. */
  label: string;
  /** The resource: a URL, a path, a scope descriptor, or external or hidden. */
  resource: PathField;
  author: Actor | null;
  lastModified: Timestamp | null;
  usageCount: number | null;
  /** The entry's own window; without it the shared window of the page applies. */
  usageWindow: UsageWindow | null;
  /** Keys the standard does not define, kept as they are. */
  extensions: Record<string, unknown>;
};

export type Generated = {
  by: Actor;
  /** null if `at` is missing. */
  at: Timestamp | null;
  extensions: Record<string, unknown>;
};

export type VerifiedEvent = {
  /** The position in the list, 1-based. */
  n: number;
  by: Actor | null;
  at: Timestamp | null;
  /** The raw entry as it stands, for the history. */
  raw: string;
  /** Whether the event counts for the tier at all. */
  counted: boolean;
  /** Why it does not count. */
  reason: null | "not-a-mapping" | "by-missing" | "at-missing" | "at-malformed";
};

export type Parameter = { name: string; type: string; required: boolean };

export type Contract = {
  runtime: string | null;
  parameters: Parameter[];
  computation:
    | { source: "field"; field: PathField }
    | { source: "inline"; block: FencedBlock }
    | { source: "missing"; field: PathField | null };
  executor: { resource: PathField; receipt: string[] | null } | null;
  attester: { resource: PathField } | null;
  /** Runtime, attester and computation present; never "attested". */
  attestable: boolean;
  reasons: Array<"no-runtime" | "no-attester" | "no-computation">;
};

export type ConceptMetadata = {
  type: string;
  title: string | null;
  description: string | null;
  resource: PathField | null;
  tags: string[];
  sources: SourceEntry[];
  usageWindow: UsageWindow | null;
  generated: Generated | null;
  verified: VerifiedEvent[];
  status: { raw: string | null; effective: EffectiveStatus };
  /** The replacement; null when absent or ignored because the page is not deprecated. */
  supersededBy: PathField | null;
  /** The raw value of `superseded_by`, also when it is ignored. */
  supersededRaw: string | null;
  staleAfter: Timestamp | null;
  /** "Last changed": `generated.at`, or `timestamp` by the fallback of 0.2 and earlier. */
  lastChanged: { iso: string; raw: string; from: "generated" | "timestamp" } | null;
  contract: Contract | null;
  /** The unknown top-level keys and whether there are unknown keys at any level. */
  extensionKeys: string[];
  hasExtensions: boolean;
};

export type NormalizeContext = {
  file: string;
  files: BundleFiles;
  pageIdOf: (file: string) => string;
  /** Whether the bundle declares 0.2 or earlier or no version. */
  legacy: boolean;
  /** The section `Computation` of the body, for an Attested Computation. */
  computation?: { found: boolean; blocks: FencedBlock[] };
};

type Report = (code: LocalFinding["code"], text: string) => void;

/** Rule 1: null, an empty string and an empty list are absent. */
export function isAbsent(v: unknown): boolean {
  return (
    v === undefined ||
    v === null ||
    (typeof v === "string" && v.trim() === "") ||
    (Array.isArray(v) && v.length === 0)
  );
}

function isMapping(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/** Rule 2: one item is a list of one. */
function asList(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [v];
}

function extensionsOf(m: Record<string, unknown>, known: readonly string[]) {
  return Object.fromEntries(Object.entries(m).filter(([k]) => !known.includes(k)));
}

/**
 * A string key. A number or a boolean is read as its text; with `quoted` the
 * warning `value-unquoted` follows. A mapping or a list is
 * a wrong shape (rule 6).
 */
export function readString(
  data: Record<string, unknown>,
  key: string,
  report: Report,
  options: { quoted?: boolean } = {},
): string | null {
  const v = data[key];
  if (isAbsent(v)) return null;
  if (typeof v === "string") return v.trim();
  if (typeof v === "number" || typeof v === "boolean") {
    if (options.quoted) {
      report("value-unquoted", `The value of ${key} is not quoted and reads as ${typeof v}.`);
    }
    return String(v);
  }
  report("entry-incomplete", `${key} has the wrong shape and is ignored.`);
  return null;
}

function readTimestamp(
  value: unknown,
  key: string,
  report: Report,
  options: { dateOnlyWarns?: boolean } = {},
): Timestamp | null {
  if (isAbsent(value)) return null;
  const t = parseTimestamp(value);
  if (t.state === "malformed") {
    report(
      "timestamp-malformed",
      `${key} "${t.raw}" is neither an RFC 3339 date-time with offset nor a full date.`,
    );
  } else if (t.dateOnly && options.dateOnlyWarns) {
    report("timestamp-date-only", `${key} "${t.raw}" is only a date; a date-time is expected.`);
  }
  return t;
}

function readActor(value: unknown, key: string, report: Report): Actor | null {
  if (typeof value !== "string") return null;
  const a = parseActor(value.trim());
  if (a.form === "malformed") {
    report(
      "actor-malformed",
      `${key} "${a.raw}" is neither <producer>/<version> nor <scheme>:<id>.`,
    );
  }
  return a;
}

function readWindow(value: unknown, key: string, report: Report): UsageWindow | null {
  if (isAbsent(value)) return null;
  if (!isMapping(value)) {
    report("entry-incomplete", `${key} is not a mapping {from, to} and is ignored.`);
    return null;
  }
  if (isAbsent(value.from) || isAbsent(value.to)) {
    report("entry-incomplete", `${key} lacks from or to and is ignored.`);
    return null;
  }
  const from = readTimestamp(value.from, `${key}.from`, report)!;
  const to = readTimestamp(value.to, `${key}.to`, report)!;
  return { from, to };
}

/** A path field, resolved with the fallback of §12.1. */
function readPathField(
  value: unknown,
  key: string,
  ctx: NormalizeContext,
  report: Report,
): PathField | null {
  if (isAbsent(value)) return null;
  if (typeof value !== "string") {
    report("entry-incomplete", `${key} is not a path or URL and is ignored.`);
    return null;
  }
  const raw = value.trim();
  const r = resolve(ctx.file, raw, ctx.files, { pathField: true });
  const field = toPathField(raw, r, ctx.pageIdOf);
  reportPathField(field, key, report);
  return field;
}

function reportPathField(field: PathField, key: string, report: Report) {
  if (field.state === "unresolved" || field.state === "directory") {
    report(
      "path-unresolved",
      `${key} "${field.raw}" does not resolve to a file of the bundle.`,
    );
  } else if (field.state === "external") {
    report("path-outside", `${key} "${field.raw}" leads out of the bundle.`);
  } else if (field.state === "hidden") {
    report("path-hidden", `${key} "${field.raw}" leads to a name starting with a dot.`);
  } else if (field.fallback) {
    report(
      "path-fallback",
      `${key} "${field.raw}" resolves only from the bundle root; write it with a leading /.`,
    );
  }
}

/** Trimmed, lowercase, several spaces as one (the spelling of tags). */
export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, " ");
}

function readTags(value: unknown, report: Report): string[] {
  if (isAbsent(value)) return [];
  if (typeof value === "string") {
    report("tags-scalar", `tags is a string, not a list; it counts as the one tag "${value}".`);
  }
  const tags: string[] = [];
  for (const item of asList(value)) {
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
      const t = normalizeTag(String(item));
      if (t && !tags.includes(t)) tags.push(t);
    } else if (!isAbsent(item)) {
      report("entry-incomplete", "A tag is not a string and is ignored.");
    }
  }
  return tags;
}

/** `sources[].resource`: URL, path or scope descriptor. */
function readSourceResource(raw: string, ctx: NormalizeContext, key: string, report: Report) {
  // A value with white space is always a descriptor.
  if (/\s/.test(raw)) return { raw, state: "descriptor" } satisfies PathField;
  const r = resolve(ctx.file, raw, ctx.files, { pathField: true });
  const field = toPathField(raw, r, ctx.pageIdOf);
  if (field.state === "unresolved" || field.state === "directory") {
    return { raw, state: "descriptor" } satisfies PathField;
  }
  if (field.state !== "url") reportPathField(field, key, report);
  return field;
}

function readSources(
  value: unknown,
  ctx: NormalizeContext,
  report: Report,
): { sources: SourceEntry[]; anyUsage: boolean } {
  const sources: SourceEntry[] = [];
  if (isAbsent(value)) return { sources, anyUsage: false };
  const ids = new Set<string>();
  let anyUsage = false;
  asList(value).forEach((entry, i) => {
    const n = i + 1;
    const key = `sources[${n}]`;
    if (!isMapping(entry)) {
      report("entry-incomplete", `${key} is not a mapping and is ignored.`);
      return;
    }
    if (isAbsent(entry.resource) || typeof entry.resource !== "string") {
      report("entry-incomplete", `${key} has no resource and is ignored.`);
      return;
    }
    const id =
      typeof entry.id === "string" && entry.id.trim()
        ? entry.id.trim()
        : typeof entry.id === "number"
          ? String(entry.id)
          : null;
    let joinable = id !== null;
    if (id !== null && ids.has(id)) {
      report("source-id-duplicate", `${key} has the id "${id}" a second time; the first wins.`);
      joinable = false;
    }
    if (id !== null) ids.add(id);
    const title = readString(entry, "title", report);
    const resource = readSourceResource(entry.resource.trim(), ctx, `${key}.resource`, report);
    let author: Actor | null = null;
    if (!isAbsent(entry.author)) {
      author = readActor(entry.author, `${key}.author`, report);
      if (!author) report("entry-incomplete", `${key}.author is not a string and is left out.`);
    }
    let usageCount: number | null = null;
    if (!isAbsent(entry.usage_count)) {
      const c = entry.usage_count;
      if (typeof c === "number" && Number.isInteger(c) && c >= 0) usageCount = c;
      else report("entry-incomplete", `${key}.usage_count is no non-negative integer.`);
    }
    if (usageCount !== null) anyUsage = true;
    const usageWindow = readWindow(entry.usage_window, `${key}.usage_window`, report);
    sources.push({
      n,
      id,
      joinable,
      anchor: `source-${(id ?? String(n)).replace(/\s+/g, "-")}`,
      title,
      label: title ?? resource.raw,
      resource,
      author,
      lastModified: readTimestamp(entry.last_modified, `${key}.last_modified`, report),
      usageCount,
      usageWindow,
      extensions: extensionsOf(entry, NESTED_KEYS.source),
    });
  });
  return { sources, anyUsage };
}

function readGenerated(value: unknown, report: Report): Generated | null {
  if (isAbsent(value)) return null;
  if (!isMapping(value)) {
    report("entry-incomplete", "generated is not a mapping {by, at} and is ignored.");
    return null;
  }
  if (isAbsent(value.by) || typeof value.by !== "string") {
    report("entry-incomplete", "generated has no by and is ignored.");
    return null;
  }
  const by = readActor(value.by, "generated.by", report)!;
  let at: Timestamp | null = null;
  if (isAbsent(value.at)) {
    report("entry-incomplete", "generated has no at; every verification counts as current.");
  } else {
    at = readTimestamp(value.at, "generated.at", report, { dateOnlyWarns: true });
  }
  return { by, at, extensions: extensionsOf(value, NESTED_KEYS.event) };
}

function readVerified(value: unknown, report: Report): VerifiedEvent[] {
  if (isAbsent(value)) return [];
  if (typeof value !== "object") {
    report("entry-incomplete", "verified is neither a list nor a mapping and is ignored.");
    return [];
  }
  return asList(value).map((entry, i): VerifiedEvent => {
    const n = i + 1;
    const key = `verified[${n}]`;
    const raw = rawText(entry);
    if (!isMapping(entry)) {
      report("entry-incomplete", `${key} is not a mapping {by, at}; it is not counted.`);
      return { n, by: null, at: null, raw, counted: false, reason: "not-a-mapping" };
    }
    const by =
      !isAbsent(entry.by) && typeof entry.by === "string"
        ? readActor(entry.by, `${key}.by`, report)
        : null;
    const at = isAbsent(entry.at)
      ? null
      : readTimestamp(entry.at, `${key}.at`, report, { dateOnlyWarns: true });
    if (!by) {
      report("entry-incomplete", `${key} has no by; it is not counted.`);
      return { n, by, at, raw, counted: false, reason: "by-missing" };
    }
    if (!at) {
      report("entry-incomplete", `${key} has no at; it is not counted.`);
      return { n, by, at, raw, counted: false, reason: "at-missing" };
    }
    if (at.state === "malformed") {
      return { n, by, at, raw, counted: false, reason: "at-malformed" };
    }
    return { n, by, at, raw, counted: true, reason: null };
  });
}

function readParameters(value: unknown, report: Report): Parameter[] {
  if (isAbsent(value)) return [];
  const list: Parameter[] = [];
  asList(value).forEach((entry, i) => {
    const key = `parameters[${i + 1}]`;
    if (!isMapping(entry)) {
      report("entry-incomplete", `${key} is not a mapping and is left out.`);
      return;
    }
    const name = typeof entry.name === "string" ? entry.name.trim() : "";
    const type = typeof entry.type === "string" ? entry.type.trim() : "";
    if (!name || !type) {
      report("entry-incomplete", `${key} lacks name or type and is left out.`);
      return;
    }
    list.push({ name, type, required: entry.required === true });
  });
  return list;
}

function readContract(
  data: Record<string, unknown>,
  ctx: NormalizeContext,
  report: Report,
): Contract {
  const runtime = readString(data, "runtime", report);
  if (!runtime) report("runtime-missing", "The Attested Computation has no runtime.");
  const parameters = readParameters(data.parameters, report);
  const field = readPathField(data.computation, "computation", ctx, report);
  const blocks = ctx.computation?.blocks ?? [];
  let computation: Contract["computation"];
  if (field) {
    if (blocks.length > 0) {
      report(
        "computation-twice",
        "computation is set and the section Computation has a fenced block; the field wins.",
      );
    }
    const exists = field.state === "page" || field.state === "asset" || field.state === "url";
    computation = exists ? { source: "field", field } : { source: "missing", field };
    if (!exists) {
      report("computation-missing", `The file of computation "${field.raw}" does not exist.`);
    }
  } else if (blocks.length > 0) {
    if (blocks.length > 1) {
      report(
        "computation-blocks",
        `The section Computation has ${blocks.length} fenced blocks; the first counts.`,
      );
    }
    computation = { source: "inline", block: blocks[0] };
  } else {
    report(
      "computation-missing",
      "Neither computation nor a fenced block in the section Computation; not attestable.",
    );
    computation = { source: "missing", field: null };
  }

  let executor: Contract["executor"] = null;
  if (!isAbsent(data.executor)) {
    if (!isMapping(data.executor)) {
      report("entry-incomplete", "executor is not a mapping and is ignored.");
    } else {
      const resource = readPathField(data.executor.resource, "executor.resource", ctx, report);
      if (!resource) {
        report("entry-incomplete", "executor has no resource and is ignored.");
      } else {
        let receipt: string[] | null = null;
        const r = data.executor.receipt;
        if (!isAbsent(r)) {
          if (Array.isArray(r) && r.every((x) => typeof x === "string"))
            receipt = r as string[];
          else report("entry-incomplete", "executor.receipt is not a list of field names.");
        }
        executor = { resource, receipt };
      }
    }
  }

  let attester: Contract["attester"] = null;
  if (isAbsent(data.attester)) {
    report("attester-missing", "The Attested Computation has no attester; not attestable.");
  } else if (!isMapping(data.attester)) {
    report("entry-incomplete", "attester is not a mapping and is ignored.");
  } else {
    const resource = readPathField(data.attester.resource, "attester.resource", ctx, report);
    if (!resource) report("entry-incomplete", "attester has no resource and is ignored.");
    else attester = { resource };
  }

  const reasons: Contract["reasons"] = [];
  if (!runtime) reasons.push("no-runtime");
  const attesterThere =
    attester !== null && ["url", "page", "asset"].includes(attester.resource.state);
  if (!attesterThere) reasons.push("no-attester");
  if (computation.source === "missing") reasons.push("no-computation");
  return {
    runtime,
    parameters,
    computation,
    executor,
    attester,
    attestable: reasons.length === 0,
    reasons,
  };
}

/** Whether a mapping the standard defines carries keys it does not define. */
function nestedExtensions(data: Record<string, unknown>): boolean {
  const has = (v: unknown, known: readonly string[]) =>
    isMapping(v) && Object.keys(v).some((k) => !known.includes(k));
  const sources = isAbsent(data.sources) ? [] : asList(data.sources);
  const verified = isAbsent(data.verified) ? [] : asList(data.verified);
  const parameters = isAbsent(data.parameters) ? [] : asList(data.parameters);
  return (
    sources.some(
      (s) =>
        has(s, NESTED_KEYS.source) || (isMapping(s) && has(s.usage_window, NESTED_KEYS.window)),
    ) ||
    verified.some((v) => has(v, NESTED_KEYS.event)) ||
    parameters.some((p) => has(p, NESTED_KEYS.parameter)) ||
    has(data.generated, NESTED_KEYS.event) ||
    has(data.usage_window, NESTED_KEYS.window) ||
    has(data.executor, NESTED_KEYS.executor) ||
    has(data.attester, NESTED_KEYS.attester)
  );
}

/**
 * Normalizes the front matter of a concept. `data.type` must be a non-empty
 * string (or a number or boolean read as text); the caller decides the kind.
 */
export function normalizeConcept(
  data: Record<string, unknown>,
  ctx: NormalizeContext,
): { meta: ConceptMetadata; findings: LocalFinding[] } {
  const findings: LocalFinding[] = [];
  const report: Report = (code, text) => findings.push({ code, file: ctx.file, text });

  const type = readString(data, "type", report, { quoted: true }) ?? "";
  const title = readString(data, "title", report, { quoted: true });
  const description = readString(data, "description", report, { quoted: true });
  const resource = readPathField(data.resource, "resource", ctx, report);
  const tags = readTags(data.tags, report);
  const { sources, anyUsage } = readSources(data.sources, ctx, report);
  const usageWindow = readWindow(data.usage_window, "usage_window", report);
  if (anyUsage && !usageWindow) {
    for (const s of sources) {
      if (s.usageCount !== null && !s.usageWindow) {
        report(
          "usage-window-missing",
          `sources[${s.n}] has usage_count but neither its own nor the shared usage_window.`,
        );
      }
    }
  }
  const generated = readGenerated(data.generated, report);
  const verified = readVerified(data.verified, report);

  // §5.3: an info when every valid event is older than the last change.
  const genAt = generated?.at?.state === "instant" ? generated.at.ms : null;
  const counted = verified.filter((v) => v.counted);
  if (
    genAt !== null &&
    counted.length > 0 &&
    counted.every((v) => v.at!.state === "instant" && v.at!.ms < genAt)
  ) {
    report(
      "verification-outdated",
      "Every verification is older than generated.at; none is current.",
    );
  }

  const statusRaw = readString(data, "status", report, { quoted: true });
  let effective: EffectiveStatus = "stable";
  if (statusRaw !== null) {
    if ((STATUS_VALUES as readonly string[]).includes(statusRaw)) {
      effective = statusRaw as EffectiveStatus;
    } else {
      effective = "unknown";
      report(
        "value-unknown",
        `status "${statusRaw}" is not draft, stable or deprecated; it is kept and not current.`,
      );
    }
  }

  let supersededBy: PathField | null = null;
  const supersededRaw = isAbsent(data.superseded_by) ? null : rawText(data.superseded_by);
  if (supersededRaw !== null) {
    if (effective !== "deprecated") {
      report(
        "superseded-not-deprecated",
        "superseded_by is set but status is not deprecated; it is ignored.",
      );
    } else {
      supersededBy = readPathField(data.superseded_by, "superseded_by", ctx, report);
    }
  }

  const staleAfter = readTimestamp(data.stale_after, "stale_after", report);

  let lastChanged: ConceptMetadata["lastChanged"] = null;
  if (generated?.at?.state === "instant") {
    lastChanged = { iso: generated.at.iso, raw: generated.at.raw, from: "generated" };
  }
  const hasTimestamp = !isAbsent(data[LEGACY_KEY]);
  if (hasTimestamp && !ctx.legacy) {
    report(
      "legacy-key",
      "timestamp is a key of OKF 0.1; in a bundle of 0.3 the date of the content is generated.at.",
    );
  } else if (hasTimestamp && isAbsent(data.generated)) {
    const t = readTimestamp(data[LEGACY_KEY], LEGACY_KEY, report);
    if (t?.state === "instant") lastChanged = { iso: t.iso, raw: t.raw, from: "timestamp" };
  }

  const contract = type === ATTESTED_COMPUTATION ? readContract(data, ctx, report) : null;

  const known = ctx.legacy ? [...STANDARD_KEYS, LEGACY_KEY] : STANDARD_KEYS;
  const extensionKeys = Object.keys(data).filter((k) => !known.includes(k) && k !== LEGACY_KEY);
  for (const k of extensionKeys) {
    if (!k.startsWith("x-")) {
      report(
        "extension-unprefixed",
        `The key ${k} is not defined by OKF; extension keys are named x-<producer>-<name>.`,
      );
    }
  }

  return {
    meta: {
      type,
      title,
      description,
      resource,
      tags,
      sources,
      usageWindow,
      generated,
      verified,
      status: { raw: statusRaw, effective },
      supersededBy,
      supersededRaw,
      staleAfter,
      lastChanged,
      contract,
      extensionKeys,
      hasExtensions: extensionKeys.length > 0 || nestedExtensions(data),
    },
    findings,
  };
}

/** The versions of OKF the application knows. */
export const KNOWN_VERSIONS: readonly string[] = ["0.1", "0.2", "0.3"];

/** Versions to which the fallbacks of §12.1 apply; no version too. */
export const LEGACY_VERSIONS: readonly string[] = ["0.1", "0.2"];

export type License =
  | { kind: "file"; field: PathField }
  | { kind: "spdx"; expression: string }
  | { kind: "text"; text: string };

export type BundleMetadata = {
  /** `okf_version` as text, or null when not declared. */
  okfVersion: string | null;
  versionKnown: boolean;
  legacy: boolean;
  title: string | null;
  description: string | null;
  license: License | null;
  licenseRaw: string | null;
  /** The keys of the root `index.md` that §8.1 does not define; they apply to the bundle. */
  extensionKeys: string[];
};

const SPDX_ID = "[A-Za-z0-9][A-Za-z0-9.+-]*";
const SPDX = new RegExp(`^\\(*${SPDX_ID}\\)*(?:\\s+(?:AND|OR|WITH)\\s+\\(*${SPDX_ID}\\)*)*$`);

/** Whether a value is a plausible SPDX expression (letters, digits, `.+-`, joined by AND, OR, WITH). */
export function isSpdx(value: string): boolean {
  return SPDX.test(value.trim());
}

/** The version a bundle declares, read first, because it decides the fallbacks. */
export function readVersion(
  data: Record<string, unknown> | null,
  report: Report,
): { okfVersion: string | null; versionKnown: boolean; legacy: boolean } {
  const okfVersion = data ? readString(data, "okf_version", report, { quoted: true }) : null;
  if (okfVersion === null) {
    report("okf-version-missing", "The root index.md does not declare okf_version.");
    return { okfVersion, versionKnown: false, legacy: true };
  }
  const versionKnown = KNOWN_VERSIONS.includes(okfVersion);
  if (!versionKnown) {
    report(
      "okf-version-unknown",
      `okf_version "${okfVersion}" is not 0.1, 0.2 or 0.3; the bundle is read as 0.3.`,
    );
  }
  return { okfVersion, versionKnown, legacy: LEGACY_VERSIONS.includes(okfVersion) };
}

/** The bundle metadata from the front matter of the root `index.md`. */
export function normalizeBundle(
  data: Record<string, unknown> | null,
  ctx: NormalizeContext,
  version: { okfVersion: string | null; versionKnown: boolean; legacy: boolean },
): { meta: BundleMetadata; findings: LocalFinding[] } {
  const findings: LocalFinding[] = [];
  const report: Report = (code, text) => findings.push({ code, file: ctx.file, text });
  const d = data ?? {};
  const title = readString(d, "title", report, { quoted: true });
  const description = readString(d, "description", report, { quoted: true });
  let license: License | null = null;
  const licenseRaw = readString(d, "license", report);
  if (licenseRaw !== null) {
    const r = resolve(ctx.file, licenseRaw, ctx.files, { pathField: true });
    const field = toPathField(licenseRaw, r, ctx.pageIdOf);
    if (field.state === "page" || field.state === "asset") {
      if (field.fallback) reportPathField(field, "license", report);
      license = { kind: "file", field };
    } else if (isSpdx(licenseRaw)) {
      license = { kind: "spdx", expression: licenseRaw };
    } else {
      report(
        "path-unresolved",
        `license "${licenseRaw}" is neither a file of the bundle nor an SPDX expression.`,
      );
      license = { kind: "text", text: licenseRaw };
    }
  }
  return {
    meta: {
      ...version,
      title,
      description,
      license,
      licenseRaw,
      extensionKeys: Object.keys(d).filter((k) => !ROOT_KEYS.includes(k)),
    },
    findings,
  };
}
