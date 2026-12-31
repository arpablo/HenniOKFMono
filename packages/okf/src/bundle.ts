import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { FindingCode, LocalFinding } from "./findings.ts";
import { imageSize } from "./image-size.ts";
import { extension, isImage, mediaType } from "./media.ts";
import { parseFrontMatter } from "./front-matter.ts";
import { type BodyFacts, bodyFacts } from "./markdown.ts";
import {
  type BundleMetadata,
  type ConceptMetadata,
  isAbsent,
  normalizeBundle,
  normalizeConcept,
  readVersion,
} from "./metadata.ts";
import { type OutlineNode, buildOutline } from "./outline.ts";
import { type Check, checkedVersion, findingsUnder } from "./check-version.ts";
import { type ExtensionId, type ExtensionSet, ALL_EXTENSIONS } from "./extensions.ts";
import { type BundleEmbed, readEmbeds } from "./embeds.ts";
import { type BundleHazard, readHazards } from "./hazards.ts";
import { checkDefinitions } from "./vocabulary.ts";
import { type BundleMap, readMaps } from "./maps.ts";
import {
  type BundleFiles,
  INDEX_FILE,
  LOG_FILE,
  type PathField,
  decideLink,
  dirOf,
  resolve,
} from "./resolve.ts";

/**
 * Reading one bundle from the file system: every file gets
 * its kind, every Markdown file its front matter, normalized; links, images
 * and path fields are resolved; media are listed; the outline and the edges
 * of the bundle graph are derived; whatever cannot be shown as meant is a
 * finding. Reading never changes a file.
 *
 * Deliberately: no `type ?? "concept"`, no lenient front matter
 * expression, no served dot paths, reference-style links count.
 */

export const BUNDLE_LIMITS = {
  /** A Markdown file over 2 MB is not read. */
  bytes: 2 * 1024 * 1024,
  /** At most 5000 Markdown files per bundle. */
  markdown: 5000,
} as const;

export type PageKind = "concept" | "index" | "log" | "other";

/** The identifier of a page: the first 32 hex characters of the SHA-256 of its path with `.md`. */
export function pageIdOf(file: string): string {
  return createHash("sha256").update(file).digest("hex").slice(0, 32);
}

/** The first 32 hex characters of the SHA-256 of a text: the fingerprint of a file. */
export function fingerprintOf(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 32);
}

/** The path of a page in its address: the file path without `.md`, a folder for its `index.md`. */
export function routeOf(file: string): string {
  if (file === INDEX_FILE) return "";
  if (path.posix.basename(file) === INDEX_FILE) return dirOf(file);
  return file.replace(/\.md$/i, "");
}

function kindOf(file: string): "index" | "log" | null {
  const base = path.posix.basename(file);
  if (base === INDEX_FILE) return "index";
  if (base === LOG_FILE) return "log";
  return null;
}

/**
 * The real path of a file of the bundle, or null: it does not exist, is no
 * regular file, has a segment starting with a dot, or a symlink leads out of
 * the bundle root.
 */
export function realFile(bundleRoot: string, relative: string): string | null {
  const parts = relative.split("/");
  if (parts.some((p) => p === "" || p === "." || p === ".." || p.startsWith("."))) return null;
  if (relative.includes("\0") || relative.includes("\\")) return null;
  try {
    const rootReal = fs.realpathSync(bundleRoot);
    const target = fs.realpathSync(path.join(/*turbopackIgnore: true*/ rootReal, ...parts));
    if (!target.startsWith(rootReal + path.sep)) return null;
    return fs.statSync(target).isFile() ? target : null;
  } catch {
    return null;
  }
}

export type FileList = {
  markdown: string[];
  assets: string[];
  dirs: string[];
};

/**
 * Every file below a bundle root, relative and sorted. Names starting with a
 * dot are not part of the bundle; symlinks inside the bundle are skipped
 * (stricter than §3.2(5)). The `.md` suffix is matched case-insensitively.
 */
export function listFiles(bundleRoot: string): FileList {
  const list: FileList = { markdown: [], assets: [], dirs: [""] };
  const walk = (dir: string, relative: string) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith(".") || e.isSymbolicLink()) continue;
      const p = relative ? `${relative}/${e.name}` : e.name;
      if (e.isDirectory()) {
        list.dirs.push(p);
        walk(path.join(/*turbopackIgnore: true*/ dir, e.name), p);
      } else if (e.isFile()) {
        (e.name.toLowerCase().endsWith(".md") ? list.markdown : list.assets).push(p);
      }
    }
  };
  let start: string;
  try {
    start = fs.realpathSync(bundleRoot);
  } catch {
    return list;
  }
  walk(start, "");
  const byCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  list.markdown.sort(byCode);
  list.assets.sort(byCode);
  list.dirs.sort(byCode);
  return list;
}

/** The Markdown files of a bundle that are read: all, or the first up to the limit with the root index. */
function markdownToRead({ markdown }: FileList): string[] {
  if (markdown.length <= BUNDLE_LIMITS.markdown) return markdown;
  const root = markdown.includes(INDEX_FILE) ? [INDEX_FILE] : [];
  const rest = markdown.filter((f) => f !== INDEX_FILE);
  return [...root, ...rest.slice(0, BUNDLE_LIMITS.markdown - root.length)];
}

/** The text and the size of a Markdown file; null when it cannot be read. */
function readMarkdown(
  bundleRoot: string,
  file: string,
): { raw: string; size: number } | "too-large" | null {
  const real = realFile(bundleRoot, file);
  if (!real) return null;
  let size: number;
  try {
    size = fs.statSync(/*turbopackIgnore: true*/ real).size;
  } catch {
    return null;
  }
  if (size > BUNDLE_LIMITS.bytes) return "too-large";
  return { raw: fs.readFileSync(/*turbopackIgnore: true*/ real, "utf8"), size };
}

/** Collects the digest of a bundle: the paths first, then each Markdown file in reading order. */
function digestOf(list: FileList) {
  const hash = createHash("sha256").update(
    JSON.stringify([list.dirs, list.assets, list.markdown]),
  );
  return {
    add(file: string, content: ReturnType<typeof readMarkdown>) {
      const text =
        content === null || content === "too-large"
          ? content
          : [content.size, fingerprintOf(content.raw)];
      hash.update(JSON.stringify([file, text]));
    },
    end: () => hash.digest("hex"),
  };
}

/**
 * What stands for everything `readBundle()` takes from the files of a bundle
 * apart from the media: every path, and the content of the Markdown files.
 * With the same digest, name and extensions a reading gives the same, except
 * for `media`, which `readMedia()` reads quickly. Reads the files but
 * parses none.
 */
export function bundleDigest(bundleRoot: string): { digest: string; assets: string[] } {
  const list = listFiles(bundleRoot);
  const digest = digestOf(list);
  for (const file of markdownToRead(list)) digest.add(file, readMarkdown(bundleRoot, file));
  return { digest: digest.end(), assets: list.assets };
}

/** The media of a bundle from the paths of its assets: every asset, served or not. */
export function readMedia(bundleRoot: string, assets: readonly string[]): MediaEntry[] {
  const media: MediaEntry[] = [];
  for (const asset of assets) {
    const real = realFile(bundleRoot, asset);
    if (!real) continue;
    const stat = fs.statSync(/*turbopackIgnore: true*/ real);
    const type = mediaType(asset);
    const size = isImage(asset) ? imageSize(real, extension(asset)) : null;
    media.push({
      path: asset,
      type,
      size: stat.size,
      width: size?.width ?? null,
      height: size?.height ?? null,
      version: createHash("sha256")
        .update(`${stat.size}\0${Math.round(stat.mtimeMs)}`)
        .digest("hex")
        .slice(0, 12),
    });
  }
  return media;
}

export type Citation = {
  /** The footnote label as written. */
  label: string;
  /** The anchor of the source in the sources panel, or null: an ordinary footnote. */
  source: string | null;
};

export type BundlePage = {
  file: string;
  pageId: string;
  /** The path in the address `/read/<bundle>/<route>`. */
  route: string;
  kind: PageKind;
  title: string;
  /** Only for a concept. */
  meta: ConceptMetadata | null;
  /** The raw front matter as mapping, or null without readable front matter. */
  frontMatter: Record<string, unknown> | null;
  /** The footnotes of a concept and the source each joins. */
  citations: Citation[];
  fingerprint: string;
  size: number;
  /** The line of the file on which the body starts. */
  bodyLine: number;
  /**
   * The plain text of the body for the search, without the
   * heading of level 1 when the title came from it.
   */
  searchText: string;
};

export type MediaEntry = {
  path: string;
  /** The type the media route serves it with, or null: an asset that is not served. */
  type: string | null;
  size: number;
  width: number | null;
  height: number | null;
  /** Changes with size and modification time; for caching. */
  version: string;
};

export type Edge = { from: string; to: string; kind: string };

export type ReadBundle = {
  /** The name of the bundle in its source, used for findings until the slug is known. */
  directory: string;
  /** What stands for the files it was read from, as `bundleDigest()` gives it. */
  digest: string;
  hasRootIndex: boolean;
  meta: BundleMetadata;
  title: string;
  pages: BundlePage[];
  media: MediaEntry[];
  outline: OutlineNode[];
  edges: Edge[];
  /**
   * Every link between two pages of the bundle, not only concepts, once per
   * pair.
   */
  pageLinks: { from: string; to: string }[];
  /** The first image of the root `index.md` that is a served image of the bundle. */
  cover: string | null;
  /** Whether at least one concept has `generated` or `verified`. */
  usesTrust: boolean;
  /** The fingerprint of the root `index.md`, or null. */
  rootFingerprint: string | null;
  /** The raw front matter of the root `index.md`. */
  rootFrontMatter: Record<string, unknown> | null;
  /**
   * What the readers of `ReadOptions.readers` gave, by the extension each
   * belongs to. A reader that did not run left no entry.
   */
  parts: Partial<Record<ExtensionId, unknown>>;
  /** The maps of the bundle: its concepts of the type `OKF-Map` (`maps.ts`). */
  maps: BundleMap[];
  /** The hazards of the bundle: its concepts of the type `OKF-Hazard` (`hazards.ts`). */
  hazards: BundleHazard[];
  /** The embeds of the bundle: the links that take in another concept (`embeds.ts`). */
  embeds: BundleEmbed[];
  findings: LocalFinding[];
};

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function validIsoDate(text: string): boolean {
  const m = ISO_DATE.exec(text);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.toISOString().slice(0, 10) === text;
}

/** The fallback title of a page: the directory for an `index.md`, else the file name. */
function fallbackTitle(file: string, directory: string): string {
  if (file === INDEX_FILE) return path.posix.basename(directory);
  if (path.posix.basename(file) === INDEX_FILE) return path.posix.basename(dirOf(file));
  return path.posix.basename(file).replace(/\.md$/i, "");
}

type Parsed = {
  file: string;
  raw: string;
  size: number;
  fm: ReturnType<typeof parseFrontMatter>;
  facts: BodyFacts;
};

/**
 * Reads a bundle. `directory` is the name under which findings name it.
 * Never throws for the content of a bundle; a file that cannot be read is a
 * finding.
 */
/** How a bundle is read. */
export type ReadOptions = {
  /** The extensions that are on (`extensions.ts`); all of them by default. */
  extensions?: ExtensionSet;
  /**
   * Readers of extensions that live outside this package. Each runs while
   * its extension is on, after the pages are read, and changes nothing.
   */
  readers?: readonly BundleReader[];
  /** Against which version it is checked; OKF 0.3 by default. */
  check?: Check;
};

/** What a reader of an extension gets of a page. */
export type ReaderPage = {
  file: string;
  kind: "concept" | "index" | "log" | "other";
  frontMatter: Record<string, unknown> | null;
  body: string;
  /** The line of the file on which the body starts. */
  bodyLine: number;
  /** The page that the OKF key `superseded_by` resolves to, if any. */
  supersededBy: string | null;
};

/**
 * A reader of an extension: it checks the pages of a bundle and gives its
 * findings and its own data, which `ReadBundle.parts` keeps under the id of
 * the extension.
 */
export type BundleReader = {
  extension: ExtensionId;
  read(
    pages: readonly ReaderPage[],
    files: BundleFiles,
    /** The extensions that are on. */
    extensions: ExtensionSet,
  ): { data: unknown; findings: LocalFinding[] };
};

export function readBundle(
  bundleRoot: string,
  directory: string,
  options: ReadOptions = {},
): ReadBundle {
  const extensions = options.extensions ?? ALL_EXTENSIONS;
  const findings: LocalFinding[] = [];
  const report = (code: FindingCode, file: string | null, text: string, line?: number | null) =>
    findings.push({ code, file, line: line ?? null, text });

  const list = listFiles(bundleRoot);
  const markdown = markdownToRead(list);
  if (markdown.length < list.markdown.length) {
    report(
      "bundle-size",
      null,
      `The bundle has ${list.markdown.length} Markdown files; the first ${BUNDLE_LIMITS.markdown} are read.`,
    );
  }

  // Paths that differ only by case collide on file systems that ignore case.
  const byLower = new Map<string, string[]>();
  for (const p of [...list.markdown, ...list.assets, ...list.dirs.filter(Boolean)]) {
    const k = p.toLowerCase();
    byLower.set(k, [...(byLower.get(k) ?? []), p]);
  }
  for (const group of byLower.values()) {
    if (group.length > 1) {
      report(
        "path-case-clash",
        group[0],
        `The paths ${group.join(", ")} differ only by case; they collide where case is ignored.`,
      );
    }
  }

  const parsed: Parsed[] = [];
  const digest = digestOf(list);
  for (const file of markdown) {
    const content = readMarkdown(bundleRoot, file);
    digest.add(file, content);
    if (content === null) continue;
    if (content === "too-large") {
      report("bundle-size", file, `The file is larger than 2 MB and is not read.`);
      continue;
    }
    const { raw, size } = content;
    const fm = parseFrontMatter(raw);
    parsed.push({ file, raw, size, fm, facts: bodyFacts(fm.body, fm.bodyLine) });
  }

  const root = parsed.find((p) => p.file === INDEX_FILE) ?? null;
  const rootData = root?.fm.state === "ok" ? root.fm.data : null;
  const versionFindings: LocalFinding[] = [];
  if (!root) {
    report("index-missing", null, "The bundle has no index.md in its root; it is read anyway.");
  }
  const version = readVersion(rootData, (code, text) =>
    versionFindings.push({ code, file: root ? INDEX_FILE : null, text }),
  );
  findings.push(...versionFindings);

  const files: BundleFiles = {
    pages: new Set(parsed.map((p) => p.file)),
    assets: new Set(list.assets),
    dirs: new Set(list.dirs),
    legacy: version.legacy,
  };

  // The addresses: an index.md claims its folder first; a page whose address
  // is taken keeps its full file path (with .md) as address.
  const routes = new Map<string, string>();
  const taken = new Set<string>();
  for (const p of [...parsed].sort(
    (a, b) => Number(kindOf(b.file) === "index") - Number(kindOf(a.file) === "index"),
  )) {
    let route = routeOf(p.file);
    if (taken.has(route)) route = p.file;
    taken.add(route);
    routes.set(p.file, route);
  }

  const pages: BundlePage[] = [];
  for (const p of parsed) {
    const reserved = kindOf(p.file);
    const fm = p.fm;
    let kind: PageKind;
    let meta: ConceptMetadata | null = null;
    let frontMatter: Record<string, unknown> | null = fm.state === "ok" ? fm.data : null;
    // A reserved file below the root breaks §8 or §9 with any front matter;
    // its own code says so, once.
    if (fm.state === "unreadable" && (reserved === null || p.file === INDEX_FILE)) {
      report("front-matter", p.file, fm.reason, 1);
    }
    if (reserved === "index") {
      kind = "index";
      if (p.file !== INDEX_FILE && fm.state !== "none") {
        report(
          "index-front-matter",
          p.file,
          "An index.md below the bundle root has front matter; it is ignored.",
          1,
        );
        frontMatter = null;
      }
    } else if (reserved === "log") {
      kind = "log";
      if (fm.state !== "none") {
        report("log-front-matter", p.file, "A log.md has front matter.", 1);
        frontMatter = null;
      }
    } else if (fm.state === "ok") {
      const t = fm.data.type;
      const typeText =
        typeof t === "string"
          ? t.trim()
          : typeof t === "number" || typeof t === "boolean"
            ? String(t)
            : "";
      if (typeText) {
        kind = "concept";
        const result = normalizeConcept(fm.data, {
          file: p.file,
          files,
          pageIdOf,
          legacy: version.legacy,
          computation: p.facts.computation,
        });
        meta = result.meta;
        findings.push(...result.findings);
      } else {
        kind = "other";
        report(
          "not-a-concept",
          p.file,
          isAbsent(t)
            ? "The front matter has no type; the file is not an OKF concept."
            : "type is not a string; the file is not an OKF concept.",
        );
      }
    } else {
      kind = "other";
      if (fm.state === "none") {
        report(
          "not-a-concept",
          p.file,
          "The file has no front matter; it is not an OKF concept.",
        );
      }
    }

    // Log files: date headings YYYY-MM-DD, newest first.
    if (kind === "log") {
      let previous: string | null = null;
      for (const h of p.facts.level2) {
        if (!validIsoDate(h.value)) {
          report(
            "log-date",
            p.file,
            `The heading "${h.value}" is not a date YYYY-MM-DD.`,
            h.line,
          );
          continue;
        }
        if (previous !== null && h.value > previous) {
          report(
            "log-order",
            p.file,
            `The date ${h.value} stands after ${previous}; the newest date comes first.`,
            h.line,
          );
        }
        previous = h.value;
      }
    }

    const fmTitle =
      (kind === "concept" || kind === "other" || p.file === INDEX_FILE) && fm.state === "ok"
        ? typeof fm.data.title === "string" && fm.data.title.trim()
          ? fm.data.title.trim()
          : typeof fm.data.title === "number" || typeof fm.data.title === "boolean"
            ? String(fm.data.title)
            : null
        : null;
    const title = fmTitle ?? p.facts.firstHeading ?? fallbackTitle(p.file, directory);

    // Footnote citations: the label is the join key into sources.
    const citations: Citation[] = [];
    if (meta) {
      const joins = new Map(
        meta.sources.filter((s) => s.joinable).map((s) => [s.id!, s.anchor]),
      );
      const labels = [
        ...new Set([...p.facts.footnoteRefs, ...p.facts.footnoteDefs].map((f) => f.value)),
      ];
      for (const label of labels) {
        const source = joins.get(label) ?? null;
        citations.push({ label, source });
        if (!source) {
          const at =
            p.facts.footnoteRefs.find((f) => f.value === label) ??
            p.facts.footnoteDefs.find((f) => f.value === label);
          report(
            "footnote-source",
            p.file,
            `The footnote [^${label}] matches no sources[].id; it stays an ordinary footnote.`,
            at?.line,
          );
        }
      }
    }

    pages.push({
      file: p.file,
      pageId: pageIdOf(p.file),
      route: routes.get(p.file)!,
      kind,
      title,
      meta,
      frontMatter,
      citations,
      fingerprint: fingerprintOf(p.raw),
      size: p.size,
      bodyLine: p.fm.bodyLine,
      // The heading that became the title, or that repeats it, is in the
      // title already.
      searchText:
        p.facts.firstHeading !== null && (fmTitle === null || p.facts.firstHeading === title)
          ? p.facts.textWithoutHeading
          : p.facts.text,
    });
  }

  const kindByFile = new Map(pages.map((p) => [p.file, p.kind]));
  const isConcept = (file: string) => kindByFile.get(file) === "concept";

  const media = readMedia(bundleRoot, list.assets);

  const edges: Edge[] = [];
  const edgeKeys = new Set<string>();
  const addEdge = (from: string, to: string, kind: string) => {
    const key = `${from}\0${to}\0${kind}`;
    if (edgeKeys.has(key) || from === to) return;
    edgeKeys.add(key);
    edges.push({ from: pageIdOf(from), to: pageIdOf(to), kind });
  };
  const pageLinks: { from: string; to: string }[] = [];
  const pageLinkKeys = new Set<string>();
  const addPageLink = (from: string, to: string) => {
    const key = `${from}\0${to}`;
    if (pageLinkKeys.has(key) || from === to) return;
    pageLinkKeys.add(key);
    pageLinks.push({ from: pageIdOf(from), to: pageIdOf(to) });
  };
  const linksByFile = new Map<string, string[]>();
  let cover: string | null = null;

  /** An image or a sign: a served image of the bundle, never loaded from outside. */
  const checkImage = (file: string, value: string, line: number | null, what: string) => {
    const r = resolve(file, value, files);
    switch (r.kind) {
      case "url":
        if (r.scheme !== "http" && r.scheme !== "https") {
          report(
            "link-scheme",
            file,
            `${what} ${value} uses another scheme; it is not shown.`,
            line,
          );
        }
        return null;
      case "asset":
        if (!isImage(r.file)) {
          report("media-type", file, `${what} ${value} is no image type that is served.`, line);
          return null;
        }
        return r.file;
      case "page":
        report("media-type", file, `${what} ${value} is a Markdown file, not an image.`, line);
        return null;
      case "external":
        report("path-outside", file, `${what} ${value} leads out of the bundle.`, line);
        return null;
      case "hidden":
        report(
          "path-hidden",
          file,
          `${what} ${value} leads to a name starting with a dot.`,
          line,
        );
        return null;
      default:
        report("media-missing", file, `${what} ${value} does not exist in the bundle.`, line);
        return null;
    }
  };

  for (const p of parsed) {
    const fromConcept = isConcept(p.file);
    linksByFile.set(
      p.file,
      p.facts.links.map((l) => l.value),
    );
    for (const link of p.facts.links) {
      const r = resolve(p.file, link.value, files);
      const d = decideLink(r, link.value);
      if (d.render === "page") {
        addPageLink(p.file, d.file);
        if (fromConcept && isConcept(d.file)) addEdge(p.file, d.file, "link");
      } else if (d.render === "text") {
        const at = link.line;
        if (d.reason === "scheme") {
          report(
            "link-scheme",
            p.file,
            `The link ${link.value} uses another scheme; it is shown as text.`,
            at,
          );
        } else if (d.reason === "broken") {
          report(
            "link-broken",
            p.file,
            `The link ${link.value} leads to no page or file of the bundle.`,
            at,
          );
        } else if (d.reason === "outside") {
          report("path-outside", p.file, `The link ${link.value} leads out of the bundle.`, at);
        } else if (d.reason === "hidden") {
          report(
            "path-hidden",
            p.file,
            `The link ${link.value} leads to a name starting with a dot.`,
            at,
          );
        } else if (d.reason === "type") {
          report(
            "media-type",
            p.file,
            `The link ${link.value} leads to a file of a type that is not served.`,
            at,
          );
        }
      }
    }
    for (const image of p.facts.images) {
      const target = checkImage(p.file, image.value, image.line, "The image");
      if (target && p.file === INDEX_FILE && !cover && mediaType(target)) cover = target;
    }
  }

  // Edges from path fields that resolve to a concept.
  for (const page of pages) {
    const m = page.meta;
    if (!m) continue;
    const field = (f: PathField | null | undefined, kind: string) => {
      if (f?.state === "page" && f.file && isConcept(f.file)) addEdge(page.file, f.file, kind);
    };
    field(m.resource, "resource");
    for (const s of m.sources) field(s.resource, "sources");
    field(m.supersededBy, "superseded_by");
    if (m.contract) {
      if (m.contract.computation.source === "field")
        field(m.contract.computation.field, "computation");
      field(m.contract.executor?.resource, "executor");
      field(m.contract.attester?.resource, "attester");
    }
  }

  const titles = new Map(pages.map((p) => [p.file, p.title]));
  const outline = buildOutline(titles, linksByFile, files);

  const bundleMeta = normalizeBundle(
    rootData,
    { file: INDEX_FILE, files, pageIdOf, legacy: version.legacy },
    version,
  );
  findings.push(...bundleMeta.findings);
  const rootPage = pages.find((p) => p.file === INDEX_FILE);

  const parsedByFile = new Map(parsed.map((p) => [p.file, p]));
  const parts: Partial<Record<ExtensionId, unknown>> = {};
  const readers = (options.readers ?? []).filter((r) => extensions.has(r.extension));
  if (readers.length > 0) {
    const readerPages: ReaderPage[] = pages.map((p) => {
      const source = parsedByFile.get(p.file);
      const superseded = p.meta?.supersededBy;
      return {
        file: p.file,
        kind: p.kind,
        frontMatter: p.frontMatter,
        body: source?.fm.body ?? "",
        bodyLine: source?.fm.bodyLine ?? 1,
        supersededBy: superseded?.state === "page" && superseded.file ? superseded.file : null,
      };
    });
    for (const reader of readers) {
      const part = reader.read(readerPages, files, extensions);
      parts[reader.extension] = part.data;
      findings.push(...part.findings);
    }
  }
  const maps = !extensions.has("maps")
    ? { maps: [], findings: [] }
    : readMaps(
        pages.map((p) => {
          const source = parsedByFile.get(p.file);
          return {
            file: p.file,
            kind: p.kind,
            type: typeof p.frontMatter?.type === "string" ? p.frontMatter.type : null,
            body: source?.fm.body ?? "",
            bodyLine: source?.fm.bodyLine ?? 1,
          };
        }),
        files,
      );
  findings.push(...maps.findings);
  const hazards = !extensions.has("hazards")
    ? { hazards: [], findings: [] }
    : readHazards(
        pages.map((p) => ({ file: p.file, kind: p.kind, frontMatter: p.frontMatter })),
        files,
      );
  findings.push(...hazards.findings);
  if (extensions.has("vocabulary")) findings.push(...checkDefinitions(pages));
  const embeds = !extensions.has("embeds")
    ? { embeds: [], findings: [] }
    : readEmbeds(
        pages.map((p) => {
          const source = parsedByFile.get(p.file);
          return {
            file: p.file,
            kind: p.kind,
            title: p.title,
            body: source?.fm.body ?? "",
            bodyLine: source?.fm.bodyLine ?? 1,
          };
        }),
        files,
      );
  findings.push(...embeds.findings);
  // An embed is a link too; the edge of its own kind says who takes a text in.
  for (const e of embeds.embeds) addEdge(e.from, e.file, "embed");

  return {
    directory,
    digest: digest.end(),
    hasRootIndex: root !== null,
    meta: bundleMeta.meta,
    title: bundleMeta.meta.title ?? root?.facts.firstHeading ?? path.posix.basename(directory),
    pages,
    media,
    outline,
    edges,
    pageLinks,
    cover,
    usesTrust: pages.some(
      (p) =>
        p.kind === "concept" &&
        p.frontMatter !== null &&
        (!isAbsent(p.frontMatter.generated) || !isAbsent(p.frontMatter.verified)),
    ),
    rootFingerprint: rootPage?.fingerprint ?? null,
    rootFrontMatter: rootData,
    parts,
    maps: maps.maps,
    hazards: hazards.hazards,
    embeds: embeds.embeds,
    findings: findingsUnder(
      checkedVersion(version.okfVersion, options.check ?? "latest"),
      findings,
      rootData,
    ),
  };
}

/**
 * The bundles of a source: a directory with an
 * `index.md` in its root is one bundle; otherwise every subdirectory with an
 * `index.md` or at least one `.md` file below it is one. Names starting with a
 * dot are skipped; an entry may be a symlink to a directory.
 */
export function findBundles(sourceRoot: string): Array<{ name: string; root: string }> {
  if (!isDirectory(sourceRoot)) return [];
  if (
    fs
      .statSync(path.join(/*turbopackIgnore: true*/ sourceRoot, INDEX_FILE), {
        throwIfNoEntry: false,
      })
      ?.isFile()
  ) {
    return [{ name: path.basename(fs.realpathSync(sourceRoot)), root: sourceRoot }];
  }
  return subBundles(sourceRoot);
}

function isDirectory(p: string): boolean {
  return fs.statSync(p, { throwIfNoEntry: false })?.isDirectory() ?? false;
}

/**
 * The bundles of a directory that holds several: every subdirectory whose
 * name does not start with a dot, also as a symlink, with at least one
 * Markdown file, sorted by name. A root `index.md` plays no part.
 */
export function subBundles(sourceRoot: string): Array<{ name: string; root: string }> {
  if (!isDirectory(sourceRoot)) return [];
  return fs
    .readdirSync(sourceRoot, { withFileTypes: true })
    .filter(
      (e) =>
        !e.name.startsWith(".") &&
        (e.isDirectory() ||
          (e.isSymbolicLink() &&
            isDirectory(path.join(/*turbopackIgnore: true*/ sourceRoot, e.name)))),
    )
    .map((e) => ({
      name: e.name,
      root: path.join(/*turbopackIgnore: true*/ sourceRoot, e.name),
    }))
    .filter((b) => listFiles(b.root).markdown.length > 0)
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}
