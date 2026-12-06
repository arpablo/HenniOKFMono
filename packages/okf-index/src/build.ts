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
  type ReadBundle,
  linkCandidates,
  linkRoute,
  pageIdOf,
  readBundle,
} from "@okfmono/okf/bundle";
import { slugify } from "@okfmono/okf/slug";
import { SCHEMA, SCHEMA_VERSION, SEARCH_SEPARATOR } from "./schema";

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
  /** The id of the Git source, or "" for the directory source. */
  source: string;
  /** The path below the directory source or below `sources/<id>/`. */
  location: string;
  /** The fetched commit of a Git source, else null. */
  commit: string | null;
  /** The order of the sources: 0 for the directory source, then as in `sources.json`. */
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
 * the first in source order keeps it; the others get `-<source id>` (in the
 * directory source a number) and the finding `bundle-duplicate`.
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

/**
 * Builds the index from the bundles at the given locations. `early` are
 * findings that arose before, while fetching the sources.
 */
export function buildIndex(
  locations: BundleLocation[],
  target: string,
  early: Finding[] = [],
  commit: string | null = null,
): { counts: Counts; findings: Finding[] } {
  const findings: Finding[] = [...early];
  const read: Array<{ loc: BundleLocation; bundle: ReadBundle }> = [];
  const slugs = assignSlugs(locations, findings);
  for (const loc of locations) {
    read.push({ loc, bundle: readBundle(loc.root, loc.directory) });
  }

  // okf-bundle: links between bundles; the target is known only now.
  const routesBySlug = new Map<string, Map<string, string>>();
  for (const { loc, bundle } of read) {
    routesBySlug.set(
      slugs.get(loc.directory)!,
      new Map(bundle.pages.map((p) => [p.route, p.pageId])),
    );
  }
  const links: Array<{
    bundle: string;
    pageId: string;
    target: string;
    targetPage: string;
    route: string;
    resolved: boolean;
  }> = [];
  for (const { loc, bundle } of read) {
    const slug = slugs.get(loc.directory)!;
    for (const l of bundle.bundleLinks) {
      const route = linkRoute(l.path);
      const target = routesBySlug.get(l.bundle)?.get(route);
      if (!target) {
        for (const candidate of linkCandidates(l.path)) {
          links.push({
            bundle: slug,
            pageId: pageIdOf(l.file),
            target: l.bundle,
            targetPage: candidate,
            route,
            resolved: false,
          });
        }
        bundle.findings.push({
          code: "link-broken",
          file: l.file,
          line: l.line,
          text: `The link ${l.raw} leads to no page of a bundle of the instance.`,
        });
      } else {
        links.push({
          bundle: slug,
          pageId: pageIdOf(l.file),
          target: l.bundle,
          targetPage: target,
          route,
          resolved: true,
        });
      }
    }
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.rmSync(target, { force: true });
  const db = new Database(target);
  try {
    db.exec(SCHEMA);
    const counts: Counts = { bundles: 0, pages: 0, concepts: 0, media: 0, findings: 0 };
    const insertMeta = db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)");
    const insertBundle = db.prepare(
      `INSERT INTO bundle (slug, directory, source, location, commit_id, position, title,
         description, okf_version, okf_version_known, legacy, license_raw, license, cover,
         has_root_index, start_page, concepts, other_pages, uses_trust, fingerprint,
         front_matter, errors, warnings, infos, conformance_errors, state)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertPage = db.prepare(
      `INSERT INTO page (bundle, page_id, file, route, kind, title, type, description, resource,
         tags, last_changed, last_changed_raw, last_changed_from, generated_by, generated_at,
         generated, verified, status_raw, status_effective, superseded_raw, superseded_page,
         superseded, stale_after_raw, stale_after, sources, usage_window, contract, citations,
         extension_keys, has_extensions, front_matter, fingerprint, size, body_line)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
         ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertEdge = db.prepare(
      "INSERT INTO edge (bundle, from_page, to_page, kind) VALUES (?, ?, ?, ?)",
    );
    const insertPageLink = db.prepare(
      "INSERT OR IGNORE INTO page_link (bundle, from_page, to_page) VALUES (?, ?, ?)",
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
    const insertLink = db.prepare(
      `INSERT OR IGNORE INTO bundle_link (bundle, page_id, target_bundle, target_page,
         target_route, resolved)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    const insertFinding = db.prepare(
      `INSERT INTO finding (bundle, scope, file, line, code, severity, text)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );

    db.transaction(() => {
      insertMeta.run("schema", String(SCHEMA_VERSION));
      // Which state of the application built it; compared at start.
      if (commit) insertMeta.run("commit", commit);
      read.forEach(({ loc, bundle: b }, position) => {
        const slug = slugs.get(loc.directory)!;
        const own = b.findings.map((f) => toFinding(f, slug, loc.directory));
        const all = [...own, ...findings.filter((f) => f.bundle === slug)];
        findings.push(...own);
        const severities = countBySeverity(all);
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
        );
        for (const p of b.pages) {
          const m = p.meta;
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
          );
        }
        for (const e of b.edges) insertEdge.run(slug, e.from, e.to, e.kind);
        for (const l of b.pageLinks) insertPageLink.run(slug, l.from, l.to);
        const pageIdByFile = new Map(b.pages.map((p) => [p.file, p.pageId]));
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
        for (const m of b.media) {
          insertMedia.run(slug, m.path, m.type, m.size, m.width, m.height, m.version);
        }
        // The search documents: the way in the outline is the names from the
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
        counts.media += b.media.length;
      });
      for (const l of links) {
        insertLink.run(l.bundle, l.pageId, l.target, l.targetPage, l.route, l.resolved ? 1 : 0);
      }
      for (const f of findings) {
        insertFinding.run(f.bundle, f.scope, f.file, f.line, f.code, f.severity, f.text);
      }
      counts.findings = findings.length;
    })();
    return { counts, findings };
  } finally {
    db.close();
  }
}
