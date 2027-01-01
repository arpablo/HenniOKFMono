import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import {
  type Finding,
  type LocalFinding,
  conformance,
  countBySeverity,
  severityOf,
} from "@okfmono/okf/findings";
import {
  type MediaEntry,
  type ReadBundle,
  pageIdOf,
  readBundle,
  readMedia,
} from "@okfmono/okf/bundle";
import type { Check } from "@okfmono/okf/check-version";
import { type ExtensionSet, ALL_EXTENSIONS, extensionList } from "@okfmono/okf/extensions";
import type { MapEntry } from "@okfmono/okf/maps";
import { type ScpRef, profileOf, scpModule, urnKey } from "@okfmono/okf-scp/scp";
import { slugify } from "@okfmono/okf/slug";
import { type ScpEntry, checkAcrossBundles, nextSeen, readSeen } from "./profile-check.ts";
import { type StoredBundle, type StoredIndex, copierInto, openStored } from "./reuse.ts";
import { SCHEMA, SCHEMA_VERSION, SEARCH_SEPARATOR } from "./schema.ts";

/**
 * From the bundles of all sources to the index. The index is built in the file `target`; it becomes valid
 * only when the sync renames it into place.
 */

/** Where a bundle lies and where it comes from. */
export type BundleLocation = {
  /** The name of the bundle directory in its source; the slug comes from it. */
  name: string;
  /** The name under which findings name the bundle; unique in the inventory. */
  directory: string;
  /** The directory of the bundle in the file system. */
  root: string;
  /** The id of the source; may be "" when there is only one. */
  source: string;
  /** The path of the bundle below its source; `bundleRoot` of the configuration resolves it. */
  location: string;
  /** The fetched commit of a Git source, else null. */
  commit: string | null;
  /** The position of the source in the list of sources; the first keeps a slug used twice. */
  rank: number;
};

export type Counts = {
  bundles: number;
  pages: number;
  concepts: number;
  media: number;
  findings: number;
};

/**
 * The slug of each bundle, from the name of its directory. With equal slugs
 * the first in source order keeps it; the others get `-<source id>` (without
 * a source id a number) and the finding `bundle-duplicate`.
 */
export function assignSlugs(
  locations: BundleLocation[],
  findings: Finding[],
): Map<string, string> {
  const ordered = [...locations].sort(
    (a, b) => a.rank - b.rank || (a.directory < b.directory ? -1 : 1),
  );
  const slugs = new Map<string, string>();
  const taken = new Map<string, BundleLocation>();
  for (const loc of ordered) {
    const base = slugify(loc.name) || "bundle";
    let slug = base;
    if (taken.has(slug)) {
      const first = taken.get(base)!;
      slug = loc.source ? `${base}-${loc.source}` : `${base}-2`;
      for (let n = 2; taken.has(slug); n++)
        slug = `${base}${loc.source ? `-${loc.source}` : ""}-${n}`;
      findings.push({
        code: "bundle-duplicate",
        severity: severityOf("bundle-duplicate"),
        bundle: slug,
        scope: loc.directory,
        file: null,
        line: null,
        text: `The slug ${base} belongs to ${first.directory} already; this bundle is ${slug}.`,
      });
    }
    taken.set(slug, loc);
    slugs.set(loc.directory, slug);
  }
  return slugs;
}

function toFinding(f: LocalFinding, slug: string | null, scope: string): Finding {
  return {
    code: f.code,
    severity: severityOf(f.code),
    bundle: slug,
    scope,
    file: f.file,
    line: f.line ?? null,
    text: f.text,
  };
}

const json = (v: unknown) => (v === null || v === undefined ? null : JSON.stringify(v));

/** How an index is built. */
export type BuildOptions = {
  /** The extensions that are on (`@okfmono/okf/extensions`); all of them by default. */
  extensions?: ExtensionSet;
  /** Against which version of OKF the bundles are checked; 0.3 by default. */
  check?: Check;
  /** What stands for everything the index is built from; `storedBuild()` of `origin` compares it. */
  origin?: string | null;
  /**
   * What stands for the code that reads the bundles. With the same one as in
   * `previous`, the bundles whose files did not change are taken over from
   * there (`reuse.ts`); without one every bundle is read.
   */
  reader?: string | null;
  /** Reads every bundle, also an unchanged one. */
  full?: boolean;
};

/** A bundle of the new index: read now, or taken over from the index in use. */
type Part = { loc: BundleLocation; slug: string } & (
  { bundle: ReadBundle; stored: null } | { bundle: null; stored: StoredBundle }
);

/**
 * Builds the index from the bundles at the given locations. `early` are
 * findings that arose before, while fetching the sources. `previous` is the
 * index in use, if any: what it remembers of the revisions of the
 * Structured Concept Profile is carried over, and with `options.reader` the
 * bundles that did not change. The index keeps which extensions were on
 * (`indexExtensions()` of `read`). `reused` counts the bundles taken over.
 */
export function buildIndex(
  locations: BundleLocation[],
  target: string,
  early: Finding[] = [],
  commit: string | null = null,
  previous: string | null = null,
  options: BuildOptions = {},
): BuildResult {
  const extensions = options.extensions ?? ALL_EXTENSIONS;
  const stored = options.full
    ? null
    : openStored(previous, options.reader, extensions, options.check);
  try {
    return build(locations, target, early, commit, previous, options, extensions, stored);
  } finally {
    stored?.close();
  }
}

export type BuildResult = { counts: Counts; findings: Finding[]; reused: number };

function build(
  locations: BundleLocation[],
  target: string,
  early: Finding[],
  commit: string | null,
  previous: string | null,
  options: BuildOptions,
  extensions: ExtensionSet,
  stored: StoredIndex | null,
): BuildResult {
  const findings: Finding[] = [...early];
  const check = options.check ?? "latest";
  const slugs = assignSlugs(locations, findings);
  const parts = locations.map((loc): Part => {
    const slug = slugs.get(loc.directory)!;
    const same = stored?.unchanged(loc.directory, loc.root);
    if (same) return { loc, slug, bundle: null, stored: same };
    const options = { extensions, modules: [scpModule], check };
    return { loc, slug, bundle: readBundle(loc.root, loc.directory, options), stored: null };
  });
  // The rules of the profile across bundles, before the counts of each bundle.
  const entries: ScpEntry[] = parts.flatMap(({ loc, slug, bundle: b, stored: same }) =>
    same
      ? stored!.entries(same, slug, loc.directory)
      : (profileOf(b)?.concepts ?? []).flatMap((c) =>
          c.id
            ? [
                {
                  bundle: slug,
                  directory: loc.directory,
                  bundleTitle: b.title,
                  file: c.file,
                  key: urnKey(c.id),
                  id: c.id,
                  lang: c.lang,
                  revision: c.revision ?? 1,
                  text: c.text,
                },
              ]
            : [],
        ),
  );
  const seenBefore = readSeen(previous);
  findings.push(...checkAcrossBundles(entries, seenBefore));
  const seen = nextSeen(entries, seenBefore);

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.rmSync(target, { force: true });
  const db = new Database(target);
  try {
    db.exec(SCHEMA);
    const copy = parts.some((p) => p.stored) ? copierInto(db, stored!.file) : null;
    const counts: Counts = { bundles: 0, pages: 0, concepts: 0, media: 0, findings: 0 };
    const insertMeta = db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)");
    const insertBundle = db.prepare(
      `INSERT INTO bundle (slug, directory, source, location, commit_id, position, title,
         description, okf_version, okf_version_known, legacy, license_raw, license, cover,
         has_root_index, start_page, concepts, other_pages, uses_trust, fingerprint,
         front_matter, errors, warnings, infos, conformance_errors, state, scp_version, scp_lang,
         digest)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
         ?)`,
    );
    const insertPage = db.prepare(
      `INSERT INTO page (bundle, page_id, file, route, kind, title, type, description, resource,
         tags, last_changed, last_changed_raw, last_changed_from, generated_by, generated_at,
         generated, verified, status_raw, status_effective, superseded_raw, superseded_page,
         superseded, stale_after_raw, stale_after, sources, usage_window, contract, citations,
         extension_keys, has_extensions, front_matter, fingerprint, size, body_line, scp_id,
         scp_key, scp_revision, scp_lang, scp_text, hazard, hazard_level, hazard_sign,
         hazard_symbol, hazard_standard)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
         ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertEdge = db.prepare(
      "INSERT INTO edge (bundle, from_page, to_page, kind) VALUES (?, ?, ?, ?)",
    );
    const insertPageLink = db.prepare(
      "INSERT OR IGNORE INTO page_link (bundle, from_page, to_page) VALUES (?, ?, ?)",
    );
    const insertRelation = db.prepare(
      `INSERT INTO scp_relation (bundle, type, from_page, from_id, from_key, to_page, to_id,
         to_key, source_page) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertMapEntry = db.prepare(
      `INSERT INTO map_entry (bundle, map_page, id, parent, depth, title, description,
         page_id, dir) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertNode = db.prepare(
      `INSERT INTO node (bundle, id, position, parent, depth, title, page_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertMedia = db.prepare(
      `INSERT INTO media (bundle, path, type, size, width, height, version)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertSearch = db.prepare(
      `INSERT INTO search (bundle, page_id, title, location, tags, text)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    const insertFinding = db.prepare(
      `INSERT INTO finding (bundle, scope, file, line, code, severity, text, own)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    const bundleColumns = (db.pragma("main.table_info(bundle)") as { name: string }[]).map(
      (c) => c.name,
    );
    const insertStored = db.prepare(
      `INSERT INTO bundle (${bundleColumns.join(", ")})
       VALUES (${bundleColumns.map((c) => `@${c}`).join(", ")})`,
    );
    /** The findings of a bundle read alone, without those across bundles. */
    const ownFindings = new Set<Finding>();

    db.transaction(() => {
      insertMeta.run("schema", String(SCHEMA_VERSION));
      insertMeta.run("extensions", JSON.stringify(extensionList(extensions)));
      insertMeta.run("check", check);
      // Which state of the application built it; compared at start.
      if (commit) insertMeta.run("commit", commit);
      if (options.origin) insertMeta.run("origin", options.origin);
      if (options.reader) insertMeta.run("reader", options.reader);
      const insertAllMedia = (slug: string, media: MediaEntry[]) => {
        for (const m of media) {
          insertMedia.run(slug, m.path, m.type, m.size, m.width, m.height, m.version);
        }
        counts.media += media.length;
      };
      parts.forEach(({ loc, slug, bundle: b, stored: same }, position) => {
        const own = same
          ? stored!.findings(same, slug)
          : b.findings.map((f) => toFinding(f, slug, loc.directory));
        const all = [...own, ...findings.filter((f) => f.bundle === slug)];
        findings.push(...own);
        for (const f of own) ownFindings.add(f);
        const severities = countBySeverity(all);
        if (same) {
          insertStored.run({
            ...same.row,
            slug,
            source: loc.source,
            location: loc.location,
            commit_id: loc.commit,
            position,
            errors: severities.error,
            warnings: severities.warning,
            infos: severities.info,
            conformance_errors: conformance(all).errors,
          });
          copy!(same.slug, slug);
          insertAllMedia(slug, readMedia(loc.root, same.assets));
          counts.bundles += 1;
          counts.pages += same.pages;
          counts.concepts += same.concepts;
          return;
        }
        const concepts = b.pages.filter((p) => p.kind === "concept").length;
        // The start page: the root index.md, else the first page of the outline.
        const firstNode = b.outline.find((n) => n.file !== null);
        const startPage = b.pages.some((p) => p.file === "index.md")
          ? pageIdOf("index.md")
          : firstNode?.file
            ? pageIdOf(firstNode.file)
            : null;
        insertBundle.run(
          slug,
          loc.directory,
          loc.source,
          loc.location,
          loc.commit,
          position,
          b.title,
          b.meta.description,
          b.meta.okfVersion,
          b.meta.versionKnown ? 1 : 0,
          b.meta.legacy ? 1 : 0,
          b.meta.licenseRaw,
          json(b.meta.license),
          b.cover,
          b.hasRootIndex ? 1 : 0,
          startPage,
          concepts,
          b.pages.length - concepts,
          b.usesTrust ? 1 : 0,
          b.rootFingerprint,
          json(b.rootFrontMatter),
          severities.error,
          severities.warning,
          severities.info,
          conformance(all).errors,
          b.pages.length > 0 ? "ok" : "empty",
          profileOf(b)?.version ?? null,
          profileOf(b)?.lang ?? null,
          b.digest,
        );
        const conceptByFile = new Map((profileOf(b)?.concepts ?? []).map((c) => [c.file, c]));
        const hazardByFile = new Map(b.hazards.map((h) => [h.file, h]));
        for (const p of b.pages) {
          const m = p.meta;
          const c = conceptByFile.get(p.file);
          const h = hazardByFile.get(p.file);
          insertPage.run(
            slug,
            p.pageId,
            p.file,
            p.route,
            p.kind,
            p.title,
            m?.type ?? null,
            m?.description ?? null,
            json(m?.resource),
            JSON.stringify(m?.tags ?? []),
            m?.lastChanged?.iso ?? null,
            m?.lastChanged?.raw ?? null,
            m?.lastChanged?.from ?? null,
            m?.generated?.by.raw ?? null,
            m?.generated?.at?.state === "instant" ? m.generated.at.iso : null,
            json(m?.generated),
            JSON.stringify(m?.verified ?? []),
            m?.status.raw ?? null,
            m ? m.status.effective : null,
            m?.supersededRaw ?? null,
            m?.supersededBy?.state === "page" ? (m.supersededBy.pageId ?? null) : null,
            json(m?.supersededBy),
            m?.staleAfter?.raw ?? null,
            m?.staleAfter
              ? m.staleAfter.state === "instant"
                ? m.staleAfter.iso
                : "malformed"
              : null,
            JSON.stringify(m?.sources ?? []),
            json(m?.usageWindow),
            json(m?.contract),
            JSON.stringify(p.citations),
            JSON.stringify(m?.extensionKeys ?? []),
            m?.hasExtensions ? 1 : 0,
            json(p.frontMatter),
            p.fingerprint,
            p.size,
            p.bodyLine,
            c?.id ?? null,
            c?.id ? urnKey(c.id) : null,
            c ? (c.revision ?? 1) : null,
            c?.lang ?? null,
            c?.text ?? null,
            h ? 1 : 0,
            h?.level ?? null,
            h?.sign ?? null,
            h?.symbol ?? null,
            h?.standard ?? null,
          );
        }
        for (const e of b.edges) insertEdge.run(slug, e.from, e.to, e.kind);
        for (const l of b.pageLinks) insertPageLink.run(slug, l.from, l.to);
        const pageIdByFile = new Map(b.pages.map((p) => [p.file, p.pageId]));
        // An end that is a page keeps the key of its concept id too, so that a
        // relation about one copy of a concept is found from every copy.
        const end = (ref: ScpRef) => {
          if ("id" in ref) return [null, ref.id, urnKey(ref.id)];
          const id = conceptByFile.get(ref.file)?.id ?? null;
          return [pageIdByFile.get(ref.file) ?? null, null, id ? urnKey(id) : null];
        };
        for (const r of profileOf(b)?.relations ?? []) {
          insertRelation.run(
            slug,
            r.type,
            ...end(r.from),
            ...end(r.to),
            pageIdByFile.get(r.source) ?? r.source,
          );
        }
        for (const map of b.maps) {
          const mapPage = pageIdByFile.get(map.file);
          if (!mapPage) continue;
          let next = 0;
          const walk = (entries: MapEntry[], parent: number | null, depth: number) => {
            for (const e of entries) {
              const id = next++;
              insertMapEntry.run(
                slug,
                mapPage,
                id,
                parent,
                depth,
                e.title,
                e.description,
                e.file ? (pageIdByFile.get(e.file) ?? null) : null,
                e.dir,
              );
              walk(e.children, id, depth + 1);
            }
          };
          walk(map.entries, null, 0);
        }
        for (const n of b.outline) {
          insertNode.run(
            slug,
            n.id,
            n.position,
            n.parent,
            n.depth,
            n.title,
            n.file ? (pageIdByFile.get(n.file) ?? null) : null,
          );
        }
        insertAllMedia(slug, b.media);
        // The search documents, one per page in the same order, so that both
        // have the same row id (`reuse.ts` relies on it): the way in the outline is the names from the
        // root to the first node that shows the page; a page no node shows
        // has only its own title there.
        const nodeById = new Map(b.outline.map((n) => [n.id, n]));
        const nodeByFile = new Map<string, (typeof b.outline)[number]>();
        for (const n of b.outline)
          if (n.file && !nodeByFile.has(n.file)) nodeByFile.set(n.file, n);
        for (const p of b.pages) {
          const names: string[] = [];
          for (
            let n = nodeByFile.get(p.file);
            n;
            n = n.parent ? nodeById.get(n.parent) : undefined
          ) {
            names.unshift(n.title);
          }
          insertSearch.run(
            slug,
            p.pageId,
            p.title,
            (names.length > 0 ? names : [p.title]).join(SEARCH_SEPARATOR),
            (p.meta?.tags ?? []).join(SEARCH_SEPARATOR),
            [p.meta?.description, p.searchText].filter(Boolean).join(" "),
          );
        }
        counts.bundles += 1;
        counts.pages += b.pages.length;
        counts.concepts += concepts;
      });
      const insertSeen = db.prepare(
        "INSERT INTO scp_seen (directory, key, lang, revision) VALUES (?, ?, ?, ?)",
      );
      for (const [k, revision] of seen) {
        const [directory, key, lang] = k.split("\u0001");
        insertSeen.run(directory, key, lang, revision);
      }
      for (const f of findings) {
        insertFinding.run(
          f.bundle,
          f.scope,
          f.file,
          f.line,
          f.code,
          f.severity,
          f.text,
          ownFindings.has(f) ? 1 : 0,
        );
      }
      counts.findings = findings.length;
      insertMeta.run("built_at", new Date().toISOString());
    })();
    return { counts, findings, reused: parts.filter((p) => p.stored).length };
  } finally {
    db.close();
  }
}
