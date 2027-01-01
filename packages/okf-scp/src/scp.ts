import { createHash } from "node:crypto";
import type { ReadBundle } from "@okfmono/okf/bundle";
import {
  type CheckedPage,
  type CodesOf,
  checkModule,
  reportAll,
} from "@okfmono/okf/checks/module";
import { cycles } from "@okfmono/okf/cycles";
import { bodyEmbeds } from "@okfmono/okf/embeds";
import { EXTENSION_TYPES, extensionType } from "@okfmono/okf/extension-types";
import type { LocalFinding } from "@okfmono/okf/findings";
import { INDEX_FILE, resolve, type BundleFiles } from "@okfmono/okf/resolve";
import { scpRules } from "@okfmono/okf/rules/scp";

/**
 * The OKF Structured Concept Profile (SCP), draft 0.2, as the reading core
 * reads it: the block `x-okf-scp` of the root `index.md` declares the profile
 * and the language of the bundle; on a concept it gives the concept id (a
 * URN), the revision, the language and the relations. The specification is
 * the bundle `manuals/okf-structured-concept-profile`. Maps, skills and
 * plugins are no part of the profile: their `type` makes them
 * (`extension-types.ts`), and the key `role` of draft 0.1 is retired.
 *
 * The profile applies only to a bundle whose root declares it. Nothing is
 * rejected: whatever does not follow the profile becomes a finding `scp-...`,
 * and a concept without a valid and unique id is known by its path. What
 * needs several bundles (copies, translations across bundles, a revision that
 * went down) is left to the index. Pure: it looks only at what it is given.
 */

export const SCP_KEY = "x-okf-scp";

/** The versions of the profile the reader knows; the last is applied to an unknown one. */
export const SCP_VERSIONS: readonly string[] = ["0.1", "0.2"];

/** The relation types of the vocabulary, each with its inverse. */
export const RELATION_TYPES = {
  contains: "part-of",
  supersedes: "superseded-by",
  "variant-of": "has-variant",
  requires: "required-by",
  "see-also": "see-also",
  "has-hazard": "hazard-of",
} as const;

export type RelationType = keyof typeof RELATION_TYPES;

const ROOT_KEYS = ["profile", "lang"];
const CONCEPT_KEYS = ["id", "revision", "lang", "relations"];

/** The key of draft 0.1 that marked a map, a skill or a plugin. */
const RETIRED_ROLE = "role";

/** An end of a relation: a page of the bundle, or a concept id. */
export type ScpRef = { file: string } | { id: string };

export type ScpRelation = {
  type: RelationType;
  from: ScpRef;
  to: ScpRef;
  /** The file in whose front matter the relation stands, or that has `superseded_by`. */
  source: string;
};

export type ScpConcept = {
  file: string;
  /** The concept id as written, if it is a valid URN that no other concept of its language has. */
  id: string | null;
  /** The revision; null when the concept states none (it counts as 1). */
  revision: number | null;
  /** The effective language, canonical: the page's own, else the bundle's, else null. */
  lang: string | null;
  /**
   * The fingerprint of the text of the concept: its front matter but for
   * `generated` and `x-okf-scp`, and its body. Two copies of the same
   * revision must have the same (decision 62).
   */
  text: string;
};

export type ScpProfile = {
  /** The version as declared. */
  version: string;
  /** The language of the bundle, canonical, or null. */
  lang: string | null;
  concepts: ScpConcept[];
  /** Each relation once, in the direction of the vocabulary. */
  relations: ScpRelation[];
};

/** What the reader needs of a page. */
export type ScpPageInput = Pick<
  CheckedPage,
  "file" | "kind" | "frontMatter" | "body" | "bodyLine" | "supersededBy"
>;

/** The codes of its findings in one bundle. */
export type ScpCode = CodesOf<typeof scpRules>;

const NID = "[a-z0-9][a-z0-9-]{0,30}[a-z0-9]";
const PCHAR = "(?:[a-z0-9\\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})";
const URN = new RegExp(`^urn:${NID}:${PCHAR}(?:${PCHAR}|/)*$`, "i");

/** Whether a value is a URN of RFC 8141 without r-, q- and f-component. */
export function isUrn(value: unknown): value is string {
  return typeof value === "string" && URN.test(value);
}

/**
 * The key under which two URNs are equal (RFC 8141 §3.1): `urn:` and the
 * namespace without regard to case, percent-encoding with its hex digits in
 * either case, in the namespace `uuid` the whole UUID without regard to case.
 */
export function urnKey(urn: string): string {
  const [, nid, ...rest] = urn.split(":");
  const lowerNid = nid.toLowerCase();
  let nss = rest.join(":").replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());
  if (lowerNid === "uuid") nss = nss.toLowerCase();
  return `urn:${lowerNid}:${nss}`;
}

/** The canonical form of a BCP 47 language tag, or null when it is none. */
export function canonicalLang(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  try {
    return Intl.getCanonicalLocales(value.trim())[0] ?? null;
  } catch {
    return null;
  }
}

/** A value as JSON with the keys of every mapping sorted, so that their order does not count. */
function stableJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(",")}]`;
  if (v instanceof Date) return JSON.stringify(v.toISOString());
  if (isMapping(v))
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJson(v[k])}`)
      .join(",")}}`;
  return JSON.stringify(v) ?? "null";
}

/**
 * The fingerprint of the text of a concept: its front matter without
 * `generated` and `x-okf-scp`, its keys in any order, and its body with its
 * line ends normalized.
 */
export function conceptText(frontMatter: Record<string, unknown> | null, body: string): string {
  const rest = Object.fromEntries(
    Object.entries(frontMatter ?? {}).filter(([k]) => k !== "generated" && k !== SCP_KEY),
  );
  return createHash("sha256")
    .update(stableJson(rest))
    .update("\n---\n")
    .update(body.replace(/\r\n?/g, "\n").trim())
    .digest("hex")
    .slice(0, 32);
}

function isMapping(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function refKey(ref: ScpRef): string {
  return "file" in ref ? `file:${ref.file}` : `id:${urnKey(ref.id)}`;
}

/** Reads the profile of a bundle; null when its root does not declare it. */
export function readProfile(
  pages: readonly ScpPageInput[],
  files: BundleFiles,
): { profile: ScpProfile | null; findings: LocalFinding<ScpCode>[] } {
  const findings: LocalFinding<ScpCode>[] = [];
  const report = (code: ScpCode, file: string | null, text: string, line?: number | null) =>
    findings.push({ code, file, line: line ?? null, text });

  const root = pages.find((p) => p.file === INDEX_FILE);
  const rootBlock = root?.frontMatter?.[SCP_KEY];
  if (rootBlock === undefined || rootBlock === null) return { profile: null, findings };
  if (!isMapping(rootBlock)) {
    report("scp-not-mapping", INDEX_FILE, `${SCP_KEY} is no mapping; the profile is not read.`);
    return { profile: null, findings };
  }
  if (rootBlock.profile === undefined || rootBlock.profile === null) {
    return { profile: null, findings };
  }
  const version =
    typeof rootBlock.profile === "string" ? rootBlock.profile : String(rootBlock.profile);
  if (typeof rootBlock.profile !== "string") {
    // The profile asks for a quoted string: YAML reads 0.1 as a number.
    report(
      "scp-version-unknown",
      INDEX_FILE,
      `${SCP_KEY}.profile is ${JSON.stringify(rootBlock.profile)}, which is no string; write the version in quotes. Version ${SCP_VERSIONS.at(-1)} is applied.`,
    );
  } else if (!SCP_VERSIONS.includes(version)) {
    report(
      "scp-version-unknown",
      INDEX_FILE,
      `${SCP_KEY}.profile is ${JSON.stringify(rootBlock.profile)}; version ${SCP_VERSIONS.at(-1)} is applied.`,
    );
  }
  for (const key of Object.keys(rootBlock)) {
    if (ROOT_KEYS.includes(key)) continue;
    if (key === "id") {
      report(
        "scp-id-outside",
        INDEX_FILE,
        `The root index.md is no concept; its ${SCP_KEY}.id is ignored.`,
      );
    } else {
      report("scp-key-unknown", INDEX_FILE, `${SCP_KEY}.${key} is not defined by the profile.`);
    }
  }
  let bundleLang: string | null = null;
  if (rootBlock.lang !== undefined && rootBlock.lang !== null) {
    bundleLang = canonicalLang(rootBlock.lang);
    if (!bundleLang) {
      report(
        "scp-lang-invalid",
        INDEX_FILE,
        `${SCP_KEY}.lang ${JSON.stringify(rootBlock.lang)} is no BCP 47 tag.`,
      );
    }
  }

  const concepts: ScpConcept[] = [];
  const blocks = new Map<string, Record<string, unknown>>();
  for (const page of pages) {
    if (page.file === INDEX_FILE) continue;
    const block = page.frontMatter?.[SCP_KEY];
    if (block === undefined || block === null) {
      if (page.kind === "concept") {
        concepts.push({
          file: page.file,
          id: null,
          revision: null,
          lang: bundleLang,
          text: conceptText(page.frontMatter, page.body),
        });
      }
      continue;
    }
    if (!isMapping(block)) {
      report(
        "scp-not-mapping",
        page.file,
        `${SCP_KEY} is no mapping; the page is read without the profile.`,
      );
      if (page.kind === "concept") {
        concepts.push({
          file: page.file,
          id: null,
          revision: null,
          lang: bundleLang,
          text: conceptText(page.frontMatter, page.body),
        });
      }
      continue;
    }
    if (page.kind !== "concept") {
      if (block.id !== undefined) {
        report(
          "scp-id-outside",
          page.file,
          `The page has no type and is no concept; its ${SCP_KEY}.id is ignored.`,
        );
      }
      continue;
    }
    blocks.set(page.file, block);
    for (const key of Object.keys(block)) {
      if (key === RETIRED_ROLE) {
        report(
          "scp-role-retired",
          page.file,
          `${SCP_KEY}.role is no key of the profile since draft 0.2 and is ignored; the type of a page makes it a map, a skill or a plugin (OKF-Map, OKF-Skill, OKF-Plugin).`,
        );
      } else if (!CONCEPT_KEYS.includes(key)) {
        report(
          "scp-key-unknown",
          page.file,
          `${SCP_KEY}.${key} is not defined by the profile.`,
        );
      }
    }
    let id: string | null = null;
    if (block.id !== undefined && block.id !== null) {
      if (isUrn(block.id)) id = block.id;
      else
        report(
          "scp-id-invalid",
          page.file,
          `${SCP_KEY}.id ${JSON.stringify(block.id)} is no URN; the page is known by its path.`,
        );
    }
    let revision: number | null = null;
    if (block.revision !== undefined && block.revision !== null) {
      const r = block.revision;
      const n =
        typeof r === "number"
          ? r
          : typeof r === "string" && /^\d+$/.test(r.trim())
            ? Number(r)
            : NaN;
      if (Number.isInteger(n) && n >= 1) revision = n;
      else
        report(
          "scp-revision-invalid",
          page.file,
          `${SCP_KEY}.revision ${JSON.stringify(r)} is no whole number of 1 or more.`,
        );
    }
    let lang = bundleLang;
    if (block.lang !== undefined && block.lang !== null) {
      const l = canonicalLang(block.lang);
      if (l) lang = l;
      else {
        report(
          "scp-lang-invalid",
          page.file,
          `${SCP_KEY}.lang ${JSON.stringify(block.lang)} is no BCP 47 tag.`,
        );
        lang = null;
      }
    }
    concepts.push({
      file: page.file,
      id,
      revision,
      lang,
      text: conceptText(page.frontMatter, page.body),
    });
  }

  // The same id twice in one language: neither keeps it.
  const byKey = new Map<string, ScpConcept[]>();
  for (const c of concepts) {
    if (!c.id) continue;
    const key = `${urnKey(c.id)} ${c.lang ?? ""}`;
    byKey.set(key, [...(byKey.get(key) ?? []), c]);
  }
  for (const group of byKey.values()) {
    if (group.length < 2) continue;
    const names = group.map((c) => c.file).join(", ");
    for (const c of group) {
      report(
        "scp-id-duplicate",
        c.file,
        `The concept id ${c.id} is used by ${names} in one language; the pages are known by their paths.`,
      );
      c.id = null;
    }
  }

  const conceptFiles = new Set(concepts.map((c) => c.file));
  const fileOfId = new Map<string, string>();
  for (const c of concepts)
    if (c.id && !fileOfId.has(urnKey(c.id))) fileOfId.set(urnKey(c.id), c.file);

  const relations = readRelations(pages, blocks, files, conceptFiles, report);
  checkRelationCycles(relations, fileOfId, report);
  checkHazardTargets(relations, pages, fileOfId, report);

  return { profile: { version, lang: bundleLang, concepts, relations }, findings };
}

type Report = (code: ScpCode, file: string | null, text: string, line?: number | null) => void;

function readRelations(
  pages: readonly ScpPageInput[],
  blocks: Map<string, Record<string, unknown>>,
  files: BundleFiles,
  conceptFiles: Set<string>,
  report: Report,
): ScpRelation[] {
  const inverse = new Map<string, RelationType>(
    Object.entries(RELATION_TYPES).map(([t, inv]) => [inv, t as RelationType]),
  );
  const out = new Map<string, ScpRelation>();
  const add = (r: ScpRelation) => {
    const symmetric = r.type === "see-also";
    let key = `${r.type} ${refKey(r.from)} ${refKey(r.to)}`;
    if (symmetric) key = `${r.type} ${[refKey(r.from), refKey(r.to)].sort().join(" ")}`;
    if (!out.has(key)) out.set(key, r);
  };

  for (const [file, block] of blocks) {
    const value = block.relations;
    if (value === undefined || value === null) continue;
    if (!isMapping(value)) {
      report("scp-relation-shape", file, `${SCP_KEY}.relations is no mapping.`);
      continue;
    }
    for (const [name, raw] of Object.entries(value)) {
      const targets = Array.isArray(raw) ? raw : [raw];
      if (targets.some((t) => typeof t !== "string")) {
        report(
          "scp-relation-shape",
          file,
          `${SCP_KEY}.relations.${name} holds a target that is no string.`,
        );
        continue;
      }
      let type: RelationType | undefined;
      let reversed = false;
      if (Object.hasOwn(RELATION_TYPES, name)) type = name as RelationType;
      else if (inverse.has(name)) {
        type = inverse.get(name);
        reversed = type !== "see-also";
      }
      if (!type) {
        report(
          "scp-relation-unknown",
          file,
          `The relation type ${name} is not in the vocabulary of the profile; it is kept as written.`,
        );
        continue;
      }
      for (const target of targets as string[]) {
        const to = targetRef(file, target, files, conceptFiles);
        if (!to) {
          report(
            "scp-relation-target",
            file,
            `The target ${target} of ${name} leads to no concept of the bundle.`,
          );
          continue;
        }
        const self: ScpRef = { file };
        add(
          reversed
            ? { type, from: to, to: self, source: file }
            : { type, from: self, to, source: file },
        );
      }
    }
  }

  // superseded_by of OKF: b replaces a.
  for (const page of pages) {
    if (page.kind !== "concept" || !page.supersededBy || !conceptFiles.has(page.supersededBy))
      continue;
    add({
      type: "supersedes",
      from: { file: page.supersededBy },
      to: { file: page.file },
      source: page.file,
    });
  }
  const supersededBy = new Map(
    pages.filter((p) => p.supersededBy).map((p) => [p.file, p.supersededBy as string]),
  );
  for (const r of out.values()) {
    if (r.type !== "supersedes" || !("file" in r.to) || !("file" in r.from)) continue;
    const okf = supersededBy.get(r.to.file);
    if (okf && okf !== r.from.file) {
      report(
        "scp-relation-superseded",
        r.source,
        `${r.from.file} supersedes ${r.to.file}, whose superseded_by names ${okf}.`,
      );
    }
  }
  return [...out.values()];
}

function targetRef(
  from: string,
  target: string,
  files: BundleFiles,
  conceptFiles: Set<string>,
): ScpRef | null {
  if (isUrn(target.trim())) return { id: target.trim() };
  const r = resolve(from, target, files, { pathField: true });
  return r.kind === "page" && conceptFiles.has(r.file) ? { file: r.file } : null;
}

/**
 * Reports each `has-hazard` whose hazard is a page of the bundle of another
 * type than `OKF-Hazard`. A hazard named by an id that no page of the bundle
 * carries may lie in another bundle and is left alone.
 */
function checkHazardTargets(
  relations: ScpRelation[],
  pages: readonly ScpPageInput[],
  fileOfId: Map<string, string>,
  report: Report,
): void {
  const typeOf = new Map(pages.map((p) => [p.file, p.frontMatter?.type]));
  for (const r of relations) {
    if (r.type !== "has-hazard") continue;
    const file = "file" in r.to ? r.to.file : fileOfId.get(urnKey(r.to.id));
    if (!file || extensionType(typeOf.get(file)) === "hazard") continue;
    report(
      "scp-hazard-target",
      r.source,
      `has-hazard names ${file}, which is not of the type ${EXTENSION_TYPES.hazard}.`,
    );
  }
}

/** Reports each cycle of `contains` or `supersedes` once, at a file in it. */
function checkRelationCycles(
  relations: ScpRelation[],
  fileOfId: Map<string, string>,
  report: Report,
): void {
  const fileOf = (ref: ScpRef) => ("file" in ref ? ref.file : fileOfId.get(urnKey(ref.id)));
  for (const type of ["contains", "supersedes"] as const) {
    const next = new Map<string, string[]>();
    for (const r of relations) {
      if (r.type !== type) continue;
      const a = fileOf(r.from);
      const b = fileOf(r.to);
      if (a && b) next.set(a, [...(next.get(a) ?? []), b]);
    }
    for (const cycle of cycles(next)) {
      report(
        "scp-relation-cycle",
        cycle[0],
        `${type} leads back to the concept: ${[...cycle, cycle[0]].join(" → ")}.`,
      );
    }
  }
}

/**
 * The profile as a module of checks for `readBundle()` of
 * `@okfmono/okf/bundle`. An application hands it over in
 * `ReadOptions.modules`; it runs while the extension `scp` is on.
 */
export const scpModule = checkModule(scpRules, ({ pages, files, extensions }, report) => {
  const { profile, findings } = readProfile(pages, files);
  reportAll(report, findings);
  if (profile && extensions.has("embeds")) {
    reportAll(report, embedLanguages(pages, files, profile));
  }
  return profile;
});

/**
 * An embed is taken as written: the reader sets in the file the link leads
 * to and never another one. So an embed that leads to a copy in another
 * language than its page, while the bundle holds the copy in the language of
 * the page, becomes the finding `scp-embed-language`.
 */
export function embedLanguages(
  pages: readonly ScpPageInput[],
  files: BundleFiles,
  profile: ScpProfile,
): LocalFinding<ScpCode>[] {
  const byFile = new Map(profile.concepts.map((c) => [c.file, c]));
  const kinds = new Map(pages.map((p) => [p.file, p.kind]));
  const findings: LocalFinding<ScpCode>[] = [];
  for (const page of pages) {
    const own = byFile.get(page.file);
    if (!own?.lang) continue;
    const { embeds } = bodyEmbeds(
      page.body,
      page.file,
      files,
      (f) => kinds.get(f) === "concept",
      page.bodyLine,
    );
    for (const e of embeds) {
      const target = byFile.get(e.file);
      if (!target?.id || !target.lang || target.lang === own.lang) continue;
      const key = urnKey(target.id);
      const copy = profile.concepts.find(
        (c) => c.id !== null && urnKey(c.id) === key && c.lang === own.lang,
      );
      if (!copy) continue;
      findings.push({
        code: "scp-embed-language",
        file: page.file,
        line: e.line,
        text: `The embed ${e.raw} leads to the copy in ${target.lang}; the page is in ${own.lang}, and ${copy.file} is the copy in that language.`,
      });
    }
  }
  return findings;
}

/** The profile of a bundle that was read with `scpModule`, or null. */
export function profileOf(bundle: Pick<ReadBundle, "parts">): ScpProfile | null {
  return (bundle.parts.scp as ScpProfile | null | undefined) ?? null;
}
