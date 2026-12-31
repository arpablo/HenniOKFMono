import fs from "node:fs";
import Database from "better-sqlite3";
import type { Finding, FindingCode, Severity } from "@okfmono/okf/findings";
import { type Citation, type PageKind, fingerprintOf, realFile } from "@okfmono/okf/bundle";
import type { ExtensionType } from "@okfmono/okf/extension-types";
import {
  type ExtensionId,
  type ExtensionSet,
  ALL_EXTENSIONS,
  activeType,
  extensionSet,
} from "@okfmono/okf/extensions";
import { type Check, type CheckedVersion, checkedVersion } from "@okfmono/okf/check-version";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { type HazardLevel, hazardLevel } from "@okfmono/okf/hazards";
import type {
  ConceptMetadata,
  Contract,
  EffectiveStatus,
  Generated,
  License,
  SourceEntry,
  UsageWindow,
  VerifiedEvent,
} from "@okfmono/okf/metadata";
import type { PathField } from "@okfmono/okf/resolve";
import { computeStaleness } from "@okfmono/okf/trust";
import { indexConfig } from "./config.ts";
import { SCHEMA_VERSION } from "./schema.ts";
import { currentScope, hiddenIn, installScope } from "./scope.ts";

/**
 * Reading access to the index. The sync swaps the file by renaming; an open
 * connection would keep seeing the old one. Therefore every access checks
 * whether the same file still lies under the name. On Windows an open file
 * cannot be replaced; the sync closes the connection before renaming with
 * `closeIndex()`. The connection lives on `globalThis`, so that every bundle
 * of Next.js sees the same one.
 *
 * This is the module the pages, routes and agent tools read bundles from. The
 * content of a page and the media are read from the source when needed
 * (`readPageSource`, `mediaFile`).
 */

type Open = {
  db: Database.Database;
  ino: number;
  file: string;
  extensions?: ExtensionSet;
  check?: Check;
};
const SLOT = Symbol.for("okfmono.index");
const slot = globalThis as unknown as Record<symbol, Open | null | undefined>;

/** Closes the open connection to the index; the next access opens anew. */
export function closeIndex(): void {
  slot[SLOT]?.db.close();
  slot[SLOT] = null;
}

/** The index, or null while there is none or it has an old schema. */
export function openIndex(): Database.Database | null {
  let file: string;
  let ino: number;
  try {
    file = indexConfig().indexFile();
    ino = fs.statSync(file).ino;
  } catch {
    closeIndex();
    return null;
  }
  const open = slot[SLOT];
  if (open && open.ino === ino && open.file === file) return open.db;
  closeIndex();
  let db: Database.Database;
  try {
    db = new Database(file, { readonly: true, fileMustExist: true });
  } catch {
    return null;
  }
  const schema = db.prepare("SELECT value FROM meta WHERE key = 'schema'").get() as
    { value: string } | undefined;
  if (schema?.value !== String(SCHEMA_VERSION)) {
    db.close();
    return null;
  }
  try {
    installScope(db);
  } catch {
    // Without the views no reader is told what it may not see.
    db.close();
    return null;
  }
  slot[SLOT] = { db, ino, file };
  return db;
}

/**
 * The extensions that were on when the index was built
 * (`@okfmono/okf/extensions`); all of them for an index that does not say.
 */
export function indexExtensions(): ExtensionSet {
  const db = openIndex();
  const open = slot[SLOT];
  if (!db || !open) return ALL_EXTENSIONS;
  if (!open.extensions) {
    const row = db.prepare("SELECT value FROM meta WHERE key = 'extensions'").get() as
      { value: string } | undefined;
    open.extensions = row ? extensionSet(JSON.parse(row.value) as unknown[]) : ALL_EXTENSIONS;
  }
  return open.extensions;
}

/** Against which version the bundles were checked when the index was built. */
export function indexCheck(): Check {
  const db = openIndex();
  const open = slot[SLOT];
  if (!db || !open) return "latest";
  if (!open.check) {
    const row = db.prepare("SELECT value FROM meta WHERE key = 'check'").get() as
      { value: string } | undefined;
    open.check = row?.value === "declared" ? "declared" : "latest";
  }
  return open.check;
}

/** Whether an extension was on when the index was built. */
export function extensionOn(id: ExtensionId): boolean {
  return indexExtensions().has(id);
}

/**
 * Whether the reader at hand sees a bundle (`scope.ts`): true without an
 * index, which holds nothing to hide.
 */
export function bundleVisible(slug: string): boolean {
  const db = openIndex();
  if (!db) return true;
  return !hiddenIn(db, currentScope()).some((b) => b.slug === slug);
}

/** The bundles the reader at hand does not see, by slug and directory; none without an index. */
export function hiddenBundles(): { slug: string; directory: string }[] {
  const db = openIndex();
  return db ? hiddenIn(db, currentScope()) : [];
}

/** The commit of the application that built the index, or null. */
/**
 * What names the index in use: it changes when a new one is moved into
 * place. Null without an index. Derived data, such as the vectors of a
 * semantic search, keeps it to know which index it matches.
 */
export function indexStamp(): string | null {
  if (!openIndex()) return null;
  try {
    const stat = fs.statSync(indexConfig().indexFile());
    return `${stat.ino}:${stat.mtimeMs}:${stat.size}`;
  } catch {
    return null;
  }
}

export function indexCommit(): string | null {
  const row = openIndex()?.prepare("SELECT value FROM meta WHERE key = 'commit'").get() as
    { value: string } | undefined;
  return row?.value ?? null;
}

const parse = <T>(v: string | null): T | null => (v === null ? null : (JSON.parse(v) as T));

/* --- Bundles ------------------------------------------------------------ */

export type BundleRow = {
  slug: string;
  /** The name under which findings name the bundle in its source. */
  directory: string;
  /** The id of the source. */
  source: string;
  location: string;
  /** The fetched commit of a Git source, else null. */
  commit: string | null;
  position: number;
  title: string;
  description: string | null;
  /** The declared `okf_version`, or null: "not declared". */
  okfVersion: string | null;
  okfVersionKnown: boolean;
  /** The version of OKF its findings and its conformance are about. */
  checkedVersion: CheckedVersion;
  /** Whether the fallbacks of 0.2 and earlier apply. */
  legacy: boolean;
  licenseRaw: string | null;
  license: License | null;
  /** The cover image, a path in the bundle, or null: the tile is typographic. */
  cover: string | null;
  hasRootIndex: boolean;
  /** The pageId of the start page, or null for a bundle without pages. */
  startPage: string | null;
  concepts: number;
  otherPages: number;
  /** Whether at least one concept has `generated` or `verified`: then tier badges show. */
  usesTrust: boolean;
  fingerprint: string | null;
  /** The raw front matter of the root `index.md`, extension keys included. */
  frontMatter: Record<string, unknown> | null;
  errors: number;
  warnings: number;
  infos: number;
  /** The findings that decide conformance; 0 means conformant with `checkedVersion`. */
  conformanceErrors: number;
  state: "ok" | "empty";
  /** The version of the OKF Structured Concept Profile the root declares, or null. */
  scpVersion: string | null;
  /** The language of the bundle under the profile, canonical, or null. */
  scpLang: string | null;
};

type RawBundle = Record<string, unknown> & {
  commit_id: string | null;
  okf_version: string | null;
  okf_version_known: number;
  legacy: number;
  license_raw: string | null;
  license: string | null;
  has_root_index: number;
  start_page: string | null;
  other_pages: number;
  uses_trust: number;
  front_matter: string | null;
  conformance_errors: number;
};

const BUNDLE_COLUMNS = "bundle.*";

function bundleRow(r: RawBundle | undefined): BundleRow | null {
  if (!r) return null;
  return {
    slug: r.slug as string,
    directory: r.directory as string,
    source: r.source as string,
    location: r.location as string,
    commit: r.commit_id,
    position: r.position as number,
    title: r.title as string,
    description: r.description as string | null,
    okfVersion: r.okf_version,
    okfVersionKnown: r.okf_version_known === 1,
    checkedVersion: checkedVersion(r.okf_version, indexCheck()),
    legacy: r.legacy === 1,
    licenseRaw: r.license_raw,
    license: parse<License>(r.license),
    cover: r.cover as string | null,
    hasRootIndex: r.has_root_index === 1,
    startPage: r.start_page,
    concepts: r.concepts as number,
    otherPages: r.other_pages,
    usesTrust: r.uses_trust === 1,
    fingerprint: r.fingerprint as string | null,
    frontMatter: parse(r.front_matter),
    errors: r.errors as number,
    warnings: r.warnings as number,
    infos: r.infos as number,
    conformanceErrors: r.conformance_errors,
    state: r.state as "ok" | "empty",
    scpVersion: (r.scp_version as string | null) ?? null,
    scpLang: (r.scp_lang as string | null) ?? null,
  };
}

/** Every bundle, by title. Without an index empty. */
export function listBundles(): BundleRow[] {
  const db = openIndex();
  if (!db) return [];
  return (
    db
      .prepare(`SELECT ${BUNDLE_COLUMNS} FROM bundle ORDER BY title COLLATE NOCASE, slug`)
      .all() as RawBundle[]
  ).map((r) => bundleRow(r)!);
}

export function getBundle(slug: string): BundleRow | null {
  return bundleRow(
    openIndex()?.prepare(`SELECT ${BUNDLE_COLUMNS} FROM bundle WHERE slug = ?`).get(slug) as
      RawBundle | undefined,
  );
}

/**
 * The directory of a bundle in the file system, as `bundleRoot` of the
 * configuration gives it from its source and location.
 */
export function bundleRoot(b: Pick<BundleRow, "source" | "location">): string {
  return indexConfig().bundleRoot(b);
}

/* --- Pages -------------------------------------------------------------- */

/** The block `x-okf-hazard` of a hazard as read: the level and the images, files of the bundle. */
export type PageHazard = {
  level: HazardLevel | null;
  sign: string | null;
  symbol: string | null;
  standard: string | null;
};

export type PageRow = {
  bundle: string;
  pageId: string;
  /** The file path relative to the bundle root, with `.md`. */
  file: string;
  /** The path in the address `/read/<bundle>/<route>`. */
  route: string;
  kind: PageKind;
  title: string;
  /** Only for a concept. */
  type: string | null;
  description: string | null;
  resource: PathField | null;
  tags: string[];
  /** "Last changed" as ISO instant, from `generated.at` or the `timestamp` fallback. */
  lastChanged: string | null;
  lastChangedRaw: string | null;
  lastChangedFrom: "generated" | "timestamp" | null;
  generatedBy: string | null;
  generatedAt: string | null;
  generated: Generated | null;
  /** Every event as read, counted or not; `@okfmono/okf/trust` computes the tier. */
  verified: VerifiedEvent[];
  statusRaw: string | null;
  /** For a concept: `stable`, `draft`, `deprecated` or `unknown`; null otherwise. */
  statusEffective: EffectiveStatus | null;
  supersededRaw: string | null;
  /** The pageId of the direct replacement, if `superseded_by` resolves to a page. */
  supersededPage: string | null;
  superseded: PathField | null;
  staleAfterRaw: string | null;
  /** ISO instant, `malformed`, or null when absent. */
  staleAfter: string | null;
  sources: SourceEntry[];
  usageWindow: UsageWindow | null;
  contract: Contract | null;
  /** The footnotes of a concept and the anchor of the source each joins. */
  citations: Citation[];
  extensionKeys: string[];
  hasExtensions: boolean;
  /** The raw front matter as mapping, or null. */
  frontMatter: Record<string, unknown> | null;
  fingerprint: string;
  size: number;
  /** The line of the file on which the body starts; for findings and comments. */
  bodyLine: number;
  /**
   * What the `type` makes of a concept: a map, a skill or a plugin. Null for any
   * other page, and while the extension of the type is off.
   */
  extension: ExtensionType | null;
  /** What a concept of the type `OKF-Hazard` states in `x-okf-hazard`; null for any other page. */
  hazard: PageHazard | null;
  /** The fields of the OKF Structured Concept Profile; null when the page is no concept under it. */
  scp: PageScp | null;
};

/** A concept under the OKF Structured Concept Profile. */
export type PageScp = {
  /** The concept id as written, or null when it has none (or an invalid or duplicate one). */
  id: string | null;
  /** The revision; 1 when the concept states none. */
  revision: number;
  /** The effective language, canonical, or null. */
  lang: string | null;
};

type RawPage = Record<string, unknown>;

/** A row of the table `page` as the application uses it; for queries outside this module. */
export function pageRow(r: RawPage | undefined): PageRow | null {
  if (!r) return null;
  const s = (k: string) => r[k] as string | null;
  return {
    bundle: r.bundle as string,
    pageId: r.page_id as string,
    file: r.file as string,
    route: r.route as string,
    kind: r.kind as PageKind,
    title: r.title as string,
    type: s("type"),
    description: s("description"),
    resource: parse(s("resource")),
    tags: parse<string[]>(s("tags")) ?? [],
    lastChanged: s("last_changed"),
    lastChangedRaw: s("last_changed_raw"),
    lastChangedFrom: s("last_changed_from") as PageRow["lastChangedFrom"],
    generatedBy: s("generated_by"),
    generatedAt: s("generated_at"),
    generated: parse(s("generated")),
    verified: parse<VerifiedEvent[]>(s("verified")) ?? [],
    statusRaw: s("status_raw"),
    statusEffective: s("status_effective") as EffectiveStatus | null,
    supersededRaw: s("superseded_raw"),
    supersededPage: s("superseded_page"),
    superseded: parse(s("superseded")),
    staleAfterRaw: s("stale_after_raw"),
    staleAfter: s("stale_after"),
    sources: parse<SourceEntry[]>(s("sources")) ?? [],
    usageWindow: parse(s("usage_window")),
    contract: parse(s("contract")),
    citations: parse<Citation[]>(s("citations")) ?? [],
    extensionKeys: parse<string[]>(s("extension_keys")) ?? [],
    hasExtensions: r.has_extensions === 1,
    frontMatter: parse(s("front_matter")),
    fingerprint: r.fingerprint as string,
    size: r.size as number,
    bodyLine: r.body_line as number,
    extension: r.kind === "concept" ? activeType(s("type"), indexExtensions()) : null,
    hazard: r.hazard
      ? {
          level: hazardLevel(r.hazard_level),
          sign: s("hazard_sign"),
          symbol: s("hazard_symbol"),
          standard: s("hazard_standard"),
        }
      : null,
    scp:
      r.scp_revision === null || r.scp_revision === undefined
        ? null
        : {
            id: s("scp_id"),
            revision: r.scp_revision as number,
            lang: s("scp_lang"),
          },
  };
}

/** The fields of a page that trust and lifecycle are computed from. */
export type ConceptColumns = Pick<
  PageRow,
  | "generated"
  | "verified"
  | "statusRaw"
  | "statusEffective"
  | "staleAfter"
  | "staleAfterRaw"
  | "contract"
>;

/**
 * The trust and lifecycle fields of a page in the shape `@okfmono/okf/trust`
 * takes (`pageTrust(conceptFields(page), now)`). Only for a concept.
 */
export function conceptFields(
  p: ConceptColumns,
): Pick<ConceptMetadata, "generated" | "verified" | "status" | "staleAfter" | "contract"> {
  return {
    generated: p.generated,
    verified: p.verified,
    status: { raw: p.statusRaw, effective: p.statusEffective ?? "stable" },
    staleAfter:
      p.staleAfterRaw === null
        ? null
        : p.staleAfter === "malformed" || p.staleAfter === null
          ? { state: "malformed", raw: p.staleAfterRaw }
          : {
              state: "instant",
              ms: Date.parse(p.staleAfter),
              iso: p.staleAfter,
              dateOnly: false,
              raw: p.staleAfterRaw,
            },
    contract: p.contract,
  };
}

/** The pages of a bundle, in the order of their files; optionally of one kind. */
export function listPages(slug: string, kind?: PageKind): PageRow[] {
  const db = openIndex();
  if (!db) return [];
  const rows = kind
    ? db
        .prepare("SELECT * FROM page WHERE bundle = ? AND kind = ? ORDER BY file")
        .all(slug, kind)
    : db.prepare("SELECT * FROM page WHERE bundle = ? ORDER BY file").all(slug);
  return (rows as RawPage[]).map((r) => pageRow(r)!);
}

/** What a list of pages needs to filter and order them, before it reads the few it shows. */
export type PageBrief = Pick<
  PageRow,
  "pageId" | "kind" | "title" | "type" | "tags" | "statusEffective"
>;

/** The pages of a bundle in the order of their files, with only the columns of `PageBrief`. */
export function listPageBriefs(slug: string): PageBrief[] {
  const rows = (openIndex()
    ?.prepare(
      `SELECT page_id, kind, title, type, tags, status_effective FROM page
       WHERE bundle = ? ORDER BY file`,
    )
    .all(slug) ?? []) as RawPage[];
  return rows.map((r) => ({
    pageId: r.page_id as string,
    kind: r.kind as PageKind,
    title: r.title as string,
    type: r.type as string | null,
    tags: parse<string[]>(r.tags as string | null) ?? [],
    statusEffective: r.status_effective as PageRow["statusEffective"],
  }));
}

/** A page by its identifier. */
export function getPage(slug: string, pageId: string): PageRow | null {
  return pageRow(
    openIndex()
      ?.prepare("SELECT * FROM page WHERE bundle = ? AND page_id = ?")
      .get(slug, pageId) as RawPage | undefined,
  );
}

/** A page by the path of its address; "" is the root page. */
export function pageByRoute(slug: string, route: string): PageRow | null {
  return pageRow(
    openIndex()
      ?.prepare("SELECT * FROM page WHERE bundle = ? AND route = ?")
      .get(slug, route) as RawPage | undefined,
  );
}

/** A page by its file path in the bundle. */
export function pageByFile(slug: string, file: string): PageRow | null {
  return pageRow(
    openIndex()?.prepare("SELECT * FROM page WHERE bundle = ? AND file = ?").get(slug, file) as
      RawPage | undefined,
  );
}

export type PageSource = {
  raw: string;
  /** The raw front matter block as it stands in the file, for "All front matter"; null without. */
  block: string | null;
  body: string;
  bodyLine: number;
  /** Whether the file changed since the sync (another fingerprint). */
  changed: boolean;
};

/** Reads the file of a page from its source. Null if it is gone or leaves the bundle. */
export function readPageSource(bundle: BundleRow, page: PageRow): PageSource | null {
  let file: string | null;
  try {
    file = realFile(bundleRoot(bundle), page.file);
  } catch {
    return null;
  }
  if (!file) return null;
  const raw = fs.readFileSync(file, "utf8");
  const fm = parseFrontMatter(raw);
  const fingerprint = fingerprintOf(raw);
  return {
    raw,
    block: fm.state === "none" ? null : fm.block,
    body: fm.body,
    bodyLine: fm.bodyLine,
    changed: fingerprint !== page.fingerprint,
  };
}

/* --- Outline ------------------------------------------------------------ */

export type NodeRow = {
  id: string;
  position: number;
  parent: string | null;
  depth: number;
  title: string;
  /** The pageId of the node's page, or null for a directory without `index.md`. */
  pageId: string | null;
};

/** Every node of the outline, in order. */
export function outline(slug: string): NodeRow[] {
  const db = openIndex();
  if (!db) return [];
  return (
    db
      .prepare(
        "SELECT id, position, parent, depth, title, page_id FROM node WHERE bundle = ? ORDER BY position",
      )
      .all(slug) as Array<Omit<NodeRow, "pageId"> & { page_id: string | null }>
  ).map(({ page_id, ...n }) => ({ ...n, pageId: page_id }));
}

export type TreeNode = NodeRow & { children: TreeNode[] };

/** The outline of a bundle as a tree, for navigation and the table of contents. */
export function outlineTree(slug: string): TreeNode[] {
  return treeOf(outline(slug));
}

/** The nodes of an outline, in its order, as a tree; for a caller that has read them already. */
export function treeOf(nodes: readonly NodeRow[]): TreeNode[] {
  const byId = new Map<string, TreeNode>();
  const roots: TreeNode[] = [];
  for (const n of nodes) {
    const t: TreeNode = { ...n, children: [] };
    byId.set(n.id, t);
    const parent = n.parent ? byId.get(n.parent) : undefined;
    if (parent) parent.children.push(t);
    else roots.push(t);
  }
  return roots;
}

/** Every page once, in the order of the outline: previous and next follow it. */
export function sequence(slug: string): Array<{ pageId: string; title: string }> {
  const seen = new Set<string>();
  const list: Array<{ pageId: string; title: string }> = [];
  for (const n of outline(slug)) {
    if (!n.pageId || seen.has(n.pageId)) continue;
    seen.add(n.pageId);
    list.push({ pageId: n.pageId, title: n.title });
  }
  return list;
}

/** The way from the top to the node of a page: the breadcrumb. Empty if none shows it. */
export function trail(slug: string, pageId: string): NodeRow[] {
  const all = outline(slug);
  const byId = new Map(all.map((n) => [n.id, n]));
  const target = all.find((n) => n.pageId === pageId);
  const way: NodeRow[] = [];
  for (let n = target; n; n = n.parent ? byId.get(n.parent) : undefined) way.unshift(n);
  return way;
}

/* --- Graph -------------------------------------------------------------- */

export type EdgeRow = { from: string; to: string; kind: string };

/** The edges that leave a page. */
export function edgesFrom(slug: string, pageId: string): EdgeRow[] {
  return (openIndex()
    ?.prepare(
      "SELECT from_page AS 'from', to_page AS 'to', kind FROM edge WHERE bundle = ? AND from_page = ?",
    )
    .all(slug, pageId) ?? []) as EdgeRow[];
}

/** The edges that point to a page; for "Linked from". */
export function edgesTo(slug: string, pageId: string): EdgeRow[] {
  return (openIndex()
    ?.prepare(
      "SELECT from_page AS 'from', to_page AS 'to', kind FROM edge WHERE bundle = ? AND to_page = ?",
    )
    .all(slug, pageId) ?? []) as EdgeRow[];
}

/* --- Media -------------------------------------------------------------- */

export type MediaRow = {
  path: string;
  /** The type the media route serves it with, or null: listed, not served. */
  type: string | null;
  size: number;
  width: number | null;
  height: number | null;
  version: string;
};

/** A file of a bundle as the index lists it, or null. */
export function getMedia(slug: string, file: string): MediaRow | null {
  return (
    (openIndex()
      ?.prepare(
        "SELECT path, type, size, width, height, version FROM media WHERE bundle = ? AND path = ?",
      )
      .get(slug, file) as MediaRow | undefined) ?? null
  );
}

export function listMedia(slug: string): MediaRow[] {
  return (openIndex()
    ?.prepare(
      "SELECT path, type, size, width, height, version FROM media WHERE bundle = ? ORDER BY path",
    )
    .all(slug) ?? []) as MediaRow[];
}

/* --- Findings ----------------------------------------------------------- */

/** Every finding of the last sync; optionally of one bundle. */
export function listFindings(slug?: string): Finding[] {
  const db = openIndex();
  if (!db) return [];
  const columns = "bundle, scope, file, line, code, severity, text";
  const rows = (
    slug === undefined
      ? db.prepare(`SELECT ${columns} FROM finding ORDER BY scope, file, line`).all()
      : db
          .prepare(`SELECT ${columns} FROM finding WHERE bundle = ? ORDER BY file, line`)
          .all(slug)
  ) as Array<{
    bundle: string | null;
    scope: string;
    file: string | null;
    line: number | null;
    code: FindingCode;
    severity: Severity;
    text: string;
  }>;
  return rows;
}

/**
 * How many findings a page has now: those of the last sync on its file, and
 * `stale` for a concept that is due for review. The same number as the
 * entries of its file in `bundleFindings()`, without reading the others.
 */
export function countPageFindings(page: PageRow, now: Date): number {
  const stored = openIndex()
    ?.prepare("SELECT COUNT(*) AS n FROM finding WHERE bundle = ? AND file = ?")
    .get(page.bundle, page.file) as { n: number } | undefined;
  const stale =
    page.kind === "concept" &&
    computeStaleness(conceptFields(page).staleAfter, now).state === "stale";
  return (stored?.n ?? 0) + (stale ? 1 : 0);
}

/**
 * The info `stale` per concept that is due for review now: staleness depends on the time, so it is no finding of the
 * sync but computed when an application asks for it.
 */
export function staleFindings(now: Date, slug?: string): Finding[] {
  const bundles =
    slug === undefined ? listBundles() : [getBundle(slug)].filter((b) => b !== null);
  const found: Finding[] = [];
  for (const b of bundles) {
    for (const p of listPages(b.slug, "concept")) {
      const s = computeStaleness(conceptFields(p).staleAfter, now);
      if (s.state !== "stale") continue;
      found.push({
        code: "stale",
        severity: "info",
        bundle: b.slug,
        scope: b.directory,
        file: p.file,
        line: null,
        text: `Due for review since ${s.since} (stale_after "${p.staleAfterRaw}").`,
      });
    }
  }
  return found;
}

/**
 * Every finding of one bundle as an application shows it: those of the
 * last sync, the findings across bundles among them, and the `stale` of now.
 */
export function bundleFindings(slug: string, now: Date): Finding[] {
  return [...listFindings(slug), ...staleFindings(now, slug)];
}
