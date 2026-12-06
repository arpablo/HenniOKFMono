import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isImage } from "@okfmono/okf/media";
import { type ReadBundle, fingerprintOf, listFiles, readBundle } from "@okfmono/okf/bundle";
import { parseFrontMatter, splitFrontMatter } from "@okfmono/okf/front-matter";
import { parseBody } from "@okfmono/okf/markdown";
import { type BundleFiles, INDEX_FILE, LOG_FILE, dirOf, resolve } from "@okfmono/okf/resolve";
import { setKeys, topLevelSegments } from "@okfmono/okf/yaml-text";
import { slugify } from "@okfmono/okf/slug";
import { pathFields, rewriteLinks, rewritePathFields, rewriteWarningImages } from "./links";

/**
 * The import of an original bundle into the knowledge base bundle. The original is only read. The
 * knowledge base bundle is a directory the application owns: every page
 * with a `type` lies there once, in the folder of its type, with its
 * identity (`x-henni-id`) and its origin (`x-henni-origin`) in the front
 * matter; one map per original holds its navigation; the text of an
 * `index.md` beside its list becomes an introduction. Importing again
 * recognizes what is there. This file works on directories only; who may
 * import and what is remembered is in `store.ts`.
 */

/** The keys the application writes into a page of the knowledge base bundle. */
export const ID_KEY = "x-henni-id";
export const ORIGIN_KEY = "x-henni-origin";
export const LANG_KEY = "x-henni-lang";

/** The fixed types and folders of the application. */
export const MAP_TYPE = "Map";
export const MAP_FOLDER = "map";
export const INTRODUCTION_TYPE = "Introduction";
export const INTRODUCTION_FOLDER = "introduction";
export const IMAGE_FOLDER = "images";
export const FILE_FOLDER = "files";

/** The title of the knowledge base bundle. */
export const KNOWLEDGE_BASE_TITLE = "Knowledge base";

/** The findings of an import. */
export const IMPORT_FINDINGS = [
  "name-collision",
  "same-identifier",
  "split-by-link",
  "differs-in-links",
  "type-not-assigned",
  "page-without-type",
  "different-licenses",
  "target-missing",
  "origin-changed",
] as const;
export type ImportFindingCode = (typeof IMPORT_FINDINGS)[number];

export type ImportFinding = {
  code: ImportFindingCode;
  /** The path of the page in the original bundle, or null: the bundle as a whole. */
  path: string | null;
  /** The file in the knowledge base bundle the finding concerns, or null. */
  file: string | null;
  text: string;
};

/** Where a page was imported from; one entry per original bundle and path. */
export type Origin = {
  bundle: string;
  path: string;
  /** The type as the original bundle names it. */
  type: string;
  /** The fingerprint of the text as it stood in the original. */
  text: string;
};

/** How the type of an original bundle is taken: the folder and the name in the library. */
export type MappedType = { folder: string; name: string } | null;

export type ImportOptions = {
  /** The slug of the original bundle; it names the origin and the map. */
  slug: string;
  /** Maps a type of the original to a type of the library, or to null. */
  mapType: (sourceType: string) => MappedType;
  /**
   * The license of the knowledge base bundle, chosen by the user: a
   * string sets it, null removes it, undefined leaves the decision to the
   * comparison of the licenses.
   */
  license?: string | null;
};

export type ImportCounts = {
  /** Pages written as a new information object. */
  added: number;
  /** Pages that are an information object that was there: its origin was added. */
  joined: number;
  /** Pages that were imported before and have the same text. */
  same: number;
  /** Pages that were imported before and have another text now; not written. */
  changed: number;
  /** Pages without a type; not imported. */
  skipped: number;
};

export type ImportResult =
  | { state: "done"; counts: ImportCounts; findings: ImportFinding[]; map: string }
  /** The licenses differ and the user has not chosen one: nothing was written. */
  | { state: "blocked"; licenses: Array<string | null>; findings: ImportFinding[] };

/* --- The files of the knowledge base bundle ---------------------------- */

type Entry = {
  /** The path in the knowledge base bundle, with `.md`. */
  file: string;
  folder: string;
  id: string;
  lang: string | null;
  type: string;
  title: string;
  description: string | null;
  origins: Origin[];
  /** The whole file as text. */
  raw: string;
  /** Whether the file must be written. */
  dirty: boolean;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function originsOf(value: unknown): Origin[] {
  if (!Array.isArray(value)) return [];
  const out: Origin[] = [];
  for (const v of value) {
    if (!v || typeof v !== "object") continue;
    const o = v as Record<string, unknown>;
    const bundle = text(o.bundle);
    const p = text(o.path);
    if (!bundle || !p) continue;
    out.push({
      bundle,
      path: p,
      type: typeof o.type === "string" ? o.type : "",
      text: typeof o.text === "string" ? o.text : "",
    });
  }
  return out;
}

/** The pages of the knowledge base bundle that are information objects. */
function readEntries(root: string): Entry[] {
  if (!fs.existsSync(path.join(root, INDEX_FILE))) return [];
  const entries: Entry[] = [];
  for (const file of listFiles(root).markdown) {
    const base = path.posix.basename(file);
    if (base === INDEX_FILE || base === LOG_FILE || !file.includes("/")) continue;
    const raw = fs.readFileSync(path.join(root, file), "utf8");
    const fm = parseFrontMatter(raw);
    if (fm.state !== "ok") continue;
    const id = text(fm.data[ID_KEY]);
    const type = text(fm.data.type);
    if (!id || !type) continue;
    entries.push({
      file,
      folder: dirOf(file),
      id,
      lang: text(fm.data[LANG_KEY]),
      type,
      title: text(fm.data.title) ?? path.posix.basename(file, ".md"),
      description: text(fm.data.description),
      origins: originsOf(fm.data[ORIGIN_KEY]),
      raw,
      dirty: false,
    });
  }
  return entries;
}

/* --- Text --------------------------------------------------------------- */

/** A value with its keys in a fixed order, for a fingerprint. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v) ?? "null";
}

/**
 * The fingerprint of the text of a page: its front matter without the type
 * and without the keys of the application, and its body as written. The
 * type is compared apart, by the type of the library.
 */
export function textFingerprint(data: Record<string, unknown>, body: string): string {
  const own: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (k === "type" || k === ID_KEY || k === ORIGIN_KEY || k === LANG_KEY) continue;
    own[k] = v;
  }
  return fingerprintOf(`${stable(own)}\n${body}`);
}

/** A value quoted as YAML: JSON is valid YAML. */
const quoted = (v: string) => JSON.stringify(v);

/** The lines of `x-henni-origin`: a block list of flow mappings. */
function originLines(origins: Origin[]): string[] {
  return [
    `${ORIGIN_KEY}:`,
    ...origins.map(
      (o) =>
        `  - { bundle: ${quoted(o.bundle)}, path: ${quoted(o.path)}, type: ${quoted(o.type)}, text: ${quoted(o.text)} }`,
    ),
  ];
}

/** The file with `x-henni-origin` set to these origins; every other line stays. */
export function withOrigins(raw: string, origins: Origin[]): string {
  const lines = raw.split("\n");
  const eol = lines[0].endsWith("\r") ? "\r" : "";
  const written = originLines(origins).map((l) => `${l}${eol}`);
  const segment = topLevelSegments(raw).find((s) => s.key === ORIGIN_KEY);
  if (segment) {
    lines.splice(segment.start, segment.end - segment.start, ...written);
  } else {
    let close = -1;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].replace(/\r$/, "") === "---") {
        close = i;
        break;
      }
    }
    if (close === -1) throw new Error("The page has no front matter.");
    lines.splice(close, 0, ...written);
  }
  return lines.join("\n");
}

/** The body of a file replaced; the front matter stays byte for byte. */
function withBody(raw: string, body: string): string {
  const split = splitFrontMatter(raw);
  return raw.slice(0, raw.length - split.body.length) + body;
}

function bodyOf(raw: string): string {
  return splitFrontMatter(raw).body;
}

/** The relative link from one file of a bundle to another. */
function relativeLink(from: string, to: string): string {
  const rel = path.posix.relative(dirOf(from) || ".", to);
  return rel
    .split("/")
    .map((s) => (s === ".." ? s : encodeURIComponent(s)))
    .join("/");
}

/* --- Introductions ------------------------------------------------------ */

/**
 * The text an `index.md` holds beside its list: its body without the first heading of level 1 and
 * without the lists whose items start with a link. Empty when nothing but
 * the list stands there.
 */
export function introductionOf(body: string): string {
  const tree = parseBody(body);
  const parts: string[] = [];
  let words = false;
  let heading = false;
  for (const node of tree.children) {
    if (node.type === "heading" && node.depth === 1 && !heading) {
      heading = true;
      continue;
    }
    if (node.type === "list") {
      const navigation = node.children.every((item) => {
        const first = item.children[0];
        return (
          first?.type === "paragraph" &&
          (first.children[0]?.type === "link" || first.children[0]?.type === "linkReference")
        );
      });
      if (navigation) continue;
    }
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    if (start === undefined || end === undefined) continue;
    if (node.type !== "definition") words = true;
    parts.push(body.slice(start, end));
  }
  return words ? `${parts.join("\n\n")}\n` : "";
}

/* --- The import --------------------------------------------------------- */

type Candidate = {
  /** The path in the original bundle. */
  path: string;
  /** The file as it is written when it is new: front matter of the original and its body. */
  raw: string;
  sourceType: string;
  folder: string;
  typeName: string;
  name: string;
  title: string;
  description: string | null;
  fingerprint: string;
  ownId: string | null;
  status: "new" | "joined" | "same" | "changed";
  id: string;
  /** The file in the knowledge base bundle. */
  file: string;
  /** Whether the file is written anew by this import. */
  fresh: boolean;
};

const key = (...parts: Array<string | null>) => parts.map((p) => p ?? "").join("\n");

/** The name an origin gives its page: the folder for an `index.md`, else the file name. */
function nameOf(origin: Pick<Origin, "bundle" | "path">): string {
  const base = path.posix.basename(origin.path);
  if (base !== INDEX_FILE) return base.replace(/\.md$/i, "");
  const dir = dirOf(origin.path);
  return dir ? path.posix.basename(dir) : origin.bundle;
}

function sha(file: string): string {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

/**
 * Imports the original bundle at `originalRoot` into the knowledge base
 * bundle at `root`, which is written in place; the caller gives a copy and
 * puts it into place afterwards. Never changes the original.
 */
export function importInto(
  root: string,
  originalRoot: string,
  options: ImportOptions,
): ImportResult {
  const slug = options.slug;
  const original: ReadBundle = readBundle(originalRoot, slug);
  const listed = listFiles(originalRoot);
  const files: BundleFiles = {
    pages: new Set(listed.markdown),
    assets: new Set(listed.assets),
    dirs: new Set(["", ...listed.dirs]),
    legacy: false,
  };
  const findings: ImportFinding[] = [];
  const report = (
    code: ImportFindingCode,
    p: string | null,
    file: string | null,
    message: string,
  ) => findings.push({ code, path: p, file, text: message });

  const entries = readEntries(root);
  const lang = text(original.rootFrontMatter?.[LANG_KEY]);

  /* The license: only this finding blocks. */
  const rootFile = path.join(root, INDEX_FILE);
  const present = fs.existsSync(rootFile);
  const before = present ? parseFrontMatter(fs.readFileSync(rootFile, "utf8")) : null;
  const current = before?.state === "ok" ? text(before.data.license) : null;
  const theirs = text(original.meta.licenseRaw);
  const others = entries.some(
    (e) => e.folder === MAP_FOLDER && !e.origins.some((o) => o.bundle === slug),
  );
  let license: string | null;
  if (options.license !== undefined) license = options.license;
  else if (!others) license = theirs;
  else if (current === theirs) license = current;
  else {
    report(
      "different-licenses",
      null,
      null,
      `The knowledge base names ${current ?? "no license"}, the bundle ${slug} names ${theirs ?? "no license"}. Choose the license that applies.`,
    );
    return { state: "blocked", licenses: [current, theirs], findings };
  }

  /* The pages of the original that become information objects. */
  const candidates: Candidate[] = [];
  const counts: ImportCounts = { added: 0, joined: 0, same: 0, changed: 0, skipped: 0 };
  for (const page of original.pages) {
    const base = path.posix.basename(page.file);
    const raw = fs.readFileSync(path.join(originalRoot, page.file), "utf8");
    if (page.kind === "concept") {
      const fm = parseFrontMatter(raw);
      if (fm.state !== "ok") continue;
      const sourceType = text(fm.data.type) ?? "";
      const mapped = options.mapType(sourceType);
      if (!mapped) {
        report(
          "type-not-assigned",
          page.file,
          null,
          `The type ${sourceType} is assigned to no type of the library; the page keeps it.`,
        );
      }
      const ownId = text(fm.data[ID_KEY]);
      candidates.push({
        path: page.file,
        raw,
        sourceType,
        folder: mapped?.folder ?? (slugify(sourceType) || "untyped"),
        typeName: mapped?.name ?? sourceType,
        name: base.replace(/\.md$/i, ""),
        title: page.title,
        description: text(fm.data.description),
        fingerprint: textFingerprint(fm.data, fm.body),
        ownId: ownId && UUID.test(ownId) ? ownId.toLowerCase() : null,
        status: "new",
        id: "",
        file: "",
        fresh: false,
      });
    } else if (page.kind === "index") {
      const intro = introductionOf(splitFrontMatter(raw).body);
      if (!intro) continue;
      const data = { title: page.title };
      candidates.push({
        path: page.file,
        raw: `---\ntype: ${quoted(INTRODUCTION_TYPE)}\ntitle: ${quoted(page.title)}\n---\n\n${intro}`,
        sourceType: "",
        folder: INTRODUCTION_FOLDER,
        typeName: INTRODUCTION_TYPE,
        name: nameOf({ bundle: slug, path: page.file }),
        title: page.title,
        description: null,
        fingerprint: textFingerprint(data, `\n${intro}`),
        ownId: null,
        status: "new",
        id: "",
        file: "",
        fresh: false,
      });
    } else if (page.kind === "other") {
      counts.skipped += 1;
      report("page-without-type", page.file, null, "The page has no type; it is not imported.");
    }
  }

  /* Identity: the origin first, then the identifier it carries, then the same text. */
  const byOrigin = new Map<string, { entry: Entry; origin: Origin }>();
  const bySame = new Map<string, string>();
  const byId = new Map<string, Entry[]>();
  for (const e of entries) {
    byId.set(e.id, [...(byId.get(e.id) ?? []), e]);
    if (e.folder === MAP_FOLDER) continue;
    for (const o of e.origins) {
      byOrigin.set(key(o.bundle, o.path), { entry: e, origin: o });
      bySame.set(key(e.folder, nameOf(o), e.lang, o.text), e.id);
    }
  }
  for (const c of candidates) {
    const known = byOrigin.get(key(slug, c.path));
    if (known) {
      c.id = known.entry.id;
      c.file = known.entry.file;
      c.status = known.origin.text === c.fingerprint ? "same" : "changed";
      if (c.status === "changed") {
        report(
          "origin-changed",
          c.path,
          c.file,
          "The page has another text than at its import. The knowledge base keeps the text it has; versions are not built yet.",
        );
      }
      continue;
    }
    const same = key(c.folder, c.name, lang, c.fingerprint);
    const id = c.ownId ?? bySame.get(same);
    if (id) {
      c.id = id;
      c.status =
        byId.has(id) || candidates.some((o) => o !== c && o.id === id) ? "joined" : "new";
      if (
        c.ownId &&
        (byId.get(id) ?? []).some(
          (e) => e.lang === lang && !e.origins.some((o) => o.text === c.fingerprint),
        )
      ) {
        report(
          "same-identifier",
          c.path,
          null,
          `Another text of the same language carries the identifier ${id}, and none supersedes the other.`,
        );
      }
    } else {
      c.id = randomUUID();
    }
    bySame.set(same, c.id);
  }

  /* Files. A name that two information objects share gets an addition on both. */
  const taken = new Map<string, string>();
  for (const e of entries) taken.set(e.file, e.id);
  const renamed = new Map<string, string>();
  const free = (folder: string, stem: string): string => {
    let file = `${folder}/${stem}.md`;
    for (let n = 2; taken.has(file); n++) file = `${folder}/${stem}-${n}.md`;
    return file;
  };
  const place = (c: Candidate, split: boolean): string => {
    const plain = `${c.folder}/${c.name}.md`;
    const rivals = entries.filter(
      (e) =>
        e.folder === c.folder && e.id !== c.id && e.origins.some((o) => nameOf(o) === c.name),
    );
    const fresh = candidates.filter(
      (o) => o !== c && o.fresh && o.folder === c.folder && o.name === c.name && o.id !== c.id,
    );
    if (!split && rivals.length === 0 && fresh.length === 0 && !taken.has(plain)) return plain;
    if (!split) {
      report(
        "name-collision",
        c.path,
        null,
        `Another information object of the type ${c.typeName} has the name ${c.name}; each file gets an addition to its name.`,
      );
      // The one that was there without an addition gets the name of its origin.
      for (const e of rivals) {
        if ((renamed.get(e.file) ?? e.file) !== plain || e.origins.length === 0) continue;
        taken.delete(plain);
        const to = free(e.folder, `${c.name}-${slugify(e.origins[0].bundle)}`);
        taken.set(to, e.id);
        renamed.set(e.file, to);
      }
      for (const o of fresh) {
        if (o.file !== plain) continue;
        taken.delete(plain);
        o.file = free(
          o.folder,
          `${o.name}-${slug}-${slugify(path.posix.basename(dirOf(o.path))) || "root"}`,
        );
        taken.set(o.file, o.id);
      }
    }
    const inBundle = fresh.length > 0;
    const stem = inBundle
      ? `${c.name}-${slug}-${slugify(path.posix.basename(dirOf(c.path))) || "root"}`
      : `${c.name}-${slug}`;
    return free(c.folder, stem);
  };
  for (const c of candidates) {
    if (c.status !== "new") continue;
    c.fresh = true;
    c.file = place(c, false);
    taken.set(c.file, c.id);
  }

  /* Renamed files: their links in every file that was there. */
  const moved = (file: string) => renamed.get(file) ?? file;
  if (renamed.size > 0) {
    for (const e of entries) {
      const body = bodyOf(e.raw);
      const next = rewriteLinks(body, (value) => {
        const hash = value.indexOf("#");
        const target = hash === -1 ? value : value.slice(0, hash);
        if (!target || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(target)) return null;
        let decoded: string;
        try {
          decoded = decodeURIComponent(target);
        } catch {
          return null;
        }
        const to = path.posix.normalize(path.posix.join(e.folder, decoded));
        if (!renamed.has(to)) return null;
        return (
          relativeLink(moved(e.file), renamed.get(to)!) + (hash === -1 ? "" : value.slice(hash))
        );
      });
      if (next !== body) {
        e.raw = withBody(e.raw, next);
        e.dirty = true;
      }
    }
  }

  /* Assets: the same bytes are the same file; the same name with other bytes gets an addition. */
  const assets = new Map<string, string>();
  const hashes = new Map<string, string>();
  const assetOf = (file: string): string => {
    const known = assets.get(file);
    if (known) return known;
    const source = path.join(originalRoot, file);
    const hash = sha(source);
    const folder = isImage(file) ? IMAGE_FOLDER : FILE_FOLDER;
    const base = path.posix.basename(file);
    const dot = base.lastIndexOf(".");
    const stem = dot > 0 ? base.slice(0, dot) : base;
    const ext = dot > 0 ? base.slice(dot) : "";
    const hashOf = (target: string): string | null => {
      if (hashes.has(target)) return hashes.get(target)!;
      const full = path.join(root, target);
      if (!fs.existsSync(full)) return null;
      const h = sha(full);
      hashes.set(target, h);
      return h;
    };
    let target = `${folder}/${base}`;
    for (let n = 1; ; n++) {
      const there = hashOf(target);
      if (there === null) {
        fs.mkdirSync(path.join(root, folder), { recursive: true });
        fs.copyFileSync(source, path.join(root, target));
        hashes.set(target, hash);
        break;
      }
      if (there === hash) break;
      target = `${folder}/${stem}-${slug}${n > 1 ? `-${n}` : ""}${ext}`;
    }
    assets.set(file, target);
    return target;
  };

  /* Links: every target of the original becomes its file in the knowledge base bundle. */
  const mapFile =
    entries.find((e) => e.folder === MAP_FOLDER && e.origins.some((o) => o.bundle === slug))
      ?.file ?? free(MAP_FOLDER, slug);
  const byPath = new Map(candidates.map((c) => [c.path, c]));
  const missing = new Set<string>();
  /**
   * The file of a candidate with every target of the original replaced by
   * its place in the knowledge base bundle: the links and images of the
   * body, the images of its warning blocks and the path fields of its front
   * matter.
   */
  const transformed = (c: Candidate, from: string, quiet: boolean): string => {
    const note = (value: string) => {
      const seen = key(c.path, value);
      if (quiet || missing.has(seen)) return;
      missing.add(seen);
      report(
        "target-missing",
        c.path,
        c.file,
        `${value} leads to a page that is not in the knowledge base bundle; it stays as written.`,
      );
    };
    const change =
      (pathField: boolean) =>
      (value: string): string | null => {
        const r = resolve(c.path, value, files, { pathField });
        const fragment = "fragment" in r && r.fragment ? `#${r.fragment}` : "";
        if (r.kind === "asset") return relativeLink(from, assetOf(r.file)) + fragment;
        if (r.kind === "page") {
          const target = byPath.get(r.file);
          if (target) return relativeLink(from, moved(target.file)) + fragment;
          // An index without an introduction of its own leads to the map.
          if (path.posix.basename(r.file) === INDEX_FILE) return relativeLink(from, mapFile);
          note(value);
        }
        // A path field that names no file is a descriptor, not a broken link.
        if (r.kind === "unresolved" && !pathField) note(value);
        return null;
      };
    const body = rewriteWarningImages(
      rewriteLinks(bodyOf(c.raw), change(false)),
      change(false),
    );
    return rewritePathFields(withBody(c.raw, body), change(true));
  };
  /** What must be equal for two files to be one: the body and the path fields. */
  const shape = (raw: string) => [bodyOf(raw), ...pathFields(raw)].join("\u0000");

  /*
   * A page that is an information object that was there joins the file
   * whose body is the same after rewriting; otherwise it gets a file of its
   * own with the same identifier ("One link, one target"). Its place can
   * change the links of others, so this repeats until nothing moves.
   */
  const joiners = candidates.filter((c) => c.status === "joined");
  const siblings = (c: Candidate): Array<{ file: string; body: string }> => [
    ...(byId.get(c.id) ?? [])
      .filter((e) => e.lang === lang)
      .map((e) => ({ file: e.file, body: shape(e.raw) })),
    ...candidates
      .filter((o) => o !== c && o.id === c.id && o.fresh && o.file)
      .map((o) => ({ file: o.file, body: shape(transformed(o, o.file, true)) })),
  ];
  for (const c of joiners) c.file = siblings(c)[0]?.file ?? "";
  for (let round = 0; round < 20; round++) {
    let stable = true;
    for (const c of joiners) {
      const body = shape(transformed(c, c.file || `${c.folder}/x.md`, true));
      const home = siblings(c).find((s) => s.body === body);
      if (home) {
        if (c.fresh) taken.delete(c.file);
        if (c.file !== home.file || c.fresh) stable = false;
        c.file = home.file;
        c.fresh = false;
      } else if (!c.fresh) {
        c.fresh = true;
        c.file = place(c, true);
        taken.set(c.file, c.id);
        stable = false;
      }
    }
    if (stable) break;
  }
  for (const c of joiners) {
    // Another text under the same identifier is reported as that, not as a split.
    if (!c.fresh || findings.some((f) => f.code === "same-identifier" && f.path === c.path))
      continue;
    report(
      "split-by-link",
      c.path,
      c.file,
      "A link or an image of this information object resolves differently per map; it has one file per target.",
    );
  }

  /* Two texts that differ only in the targets they spell are two information objects. */
  const blank = (body: string) =>
    rewriteWarningImages(
      rewriteLinks(body, () => "x"),
      () => "x",
    );
  for (const c of candidates) {
    if (c.status !== "new") continue;
    const twin = entries.find(
      (e) =>
        e.folder === c.folder &&
        e.id !== c.id &&
        e.lang === lang &&
        e.origins.some((o) => nameOf(o) === c.name) &&
        blank(bodyOf(e.raw)) === blank(bodyOf(c.raw)),
    );
    if (twin) {
      report(
        "differs-in-links",
        c.path,
        c.file,
        `The text differs from ${moved(twin.file)} only in the targets of its links or images; they are two information objects.`,
      );
    }
  }

  /* Writing. */
  const write = (file: string, content: string) => {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };
  for (const [from, to] of renamed) {
    fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
    fs.renameSync(path.join(root, from), path.join(root, to));
  }
  for (const e of entries) e.file = moved(e.file);
  const byFile = new Map(entries.map((e) => [e.file, e]));
  for (const c of candidates) {
    const origin: Origin = {
      bundle: slug,
      path: c.path,
      type: c.sourceType,
      text: c.fingerprint,
    };
    if (c.status === "same") counts.same += 1;
    else if (c.status === "changed") counts.changed += 1;
    else if (c.fresh) {
      const keys: Record<string, string> = { type: c.typeName, [ID_KEY]: c.id };
      if (lang) keys[LANG_KEY] = lang;
      const raw = withOrigins(setKeys(transformed(c, c.file, false), keys), [origin]);
      const entry: Entry = {
        file: c.file,
        folder: c.folder,
        id: c.id,
        lang,
        type: c.typeName,
        title: c.title,
        description: c.description,
        origins: [origin],
        raw,
        dirty: true,
      };
      entries.push(entry);
      byFile.set(c.file, entry);
      if (c.status === "new") counts.added += 1;
      else counts.joined += 1;
    } else {
      // The information object was there with this body: one more origin.
      const entry = byFile.get(c.file)!;
      entry.origins = [...entry.origins, origin];
      entry.raw = withOrigins(entry.raw, entry.origins);
      entry.dirty = true;
      counts.joined += 1;
    }
  }

  /* The map of the original: its outline as a nested list. */
  const children = new Map<string | null, typeof original.outline>();
  for (const n of original.outline) {
    children.set(n.parent, [...(children.get(n.parent) ?? []), n]);
  }
  const fileOf = (p: string) => moved(byPath.get(p)?.file ?? "");
  const lines: string[] = [];
  const list = (parent: string | null, depth: number): number => {
    let written = 0;
    const nodes = [...(children.get(parent) ?? [])].sort((a, b) => a.position - b.position);
    for (const n of nodes) {
      const indent = "  ".repeat(depth);
      const isDir =
        n.id.endsWith("/") || (n.file !== null && path.posix.basename(n.file) === INDEX_FILE);
      if (!isDir) {
        const target = n.file ? fileOf(n.file) : "";
        if (!target) continue;
        lines.push(`${indent}* [${n.title}](${relativeLink(mapFile, target)})`);
        written += 1;
        continue;
      }
      const intro = n.file ? fileOf(n.file) : "";
      if (parent === null && n.file === INDEX_FILE) {
        // The root: its introduction is the first entry, its pages follow on the same level.
        if (intro) {
          lines.push(`${indent}* [${n.title}](${relativeLink(mapFile, intro)})`);
          written += 1;
        }
        written += list(n.id, depth);
        continue;
      }
      const at = lines.length;
      lines.push(`${indent}* ${n.title}`);
      let below = 0;
      if (intro) {
        lines.push(`${indent}  * [${n.title}](${relativeLink(mapFile, intro)})`);
        below += 1;
      }
      below += list(n.id, depth + 1);
      if (below === 0) lines.splice(at);
      else written += 1;
    }
    return written;
  };
  list(null, 0);
  const mapEntry = byFile.get(mapFile);
  const mapOrigin: Origin = {
    bundle: slug,
    path: INDEX_FILE,
    type: "",
    text: original.rootFingerprint ?? "",
  };
  const mapDescription = text(original.meta.description);
  const mapRaw = [
    "---",
    `type: ${quoted(MAP_TYPE)}`,
    `title: ${quoted(original.title)}`,
    ...(mapDescription ? [`description: ${quoted(mapDescription)}`] : []),
    `${ID_KEY}: ${quoted(mapEntry?.id ?? randomUUID())}`,
    ...(lang ? [`${LANG_KEY}: ${quoted(lang)}`] : []),
    ...originLines([mapOrigin]),
    "---",
    "",
    ...lines,
    "",
  ].join("\n");
  if (mapEntry) {
    if (mapEntry.raw !== mapRaw) {
      mapEntry.raw = mapRaw;
      mapEntry.dirty = true;
    }
    mapEntry.title = original.title;
    mapEntry.description = mapDescription;
  } else {
    entries.push({
      file: mapFile,
      folder: MAP_FOLDER,
      id: "",
      lang,
      type: MAP_TYPE,
      title: original.title,
      description: mapDescription,
      origins: [mapOrigin],
      raw: mapRaw,
      dirty: true,
    });
  }
  for (const e of entries) if (e.dirty) write(e.file, e.raw);

  /* The lists: one `index.md` per type folder, and the root. */
  const folders = new Map<string, Entry[]>();
  for (const e of entries) folders.set(e.folder, [...(folders.get(e.folder) ?? []), e]);
  const byTitle = (a: Entry, b: Entry) =>
    a.title.localeCompare(b.title, "en") || (a.file < b.file ? -1 : 1);
  const order = [...folders.keys()].sort((a, b) =>
    a === MAP_FOLDER ? -1 : b === MAP_FOLDER ? 1 : a < b ? -1 : 1,
  );
  const typeOf = (folder: string) => folders.get(folder)![0].type;
  for (const folder of order) {
    const pages = folders.get(folder)!.sort(byTitle);
    write(
      `${folder}/${INDEX_FILE}`,
      [
        `# ${typeOf(folder)}`,
        "",
        ...pages.map(
          (e) =>
            `* [${e.title}](${relativeLink(`${folder}/${INDEX_FILE}`, e.file)})${e.description ? ` - ${e.description}` : ""}`,
        ),
        "",
      ].join("\n"),
    );
  }
  const maps = (folders.get(MAP_FOLDER) ?? []).sort(byTitle).map((e) => e.title);
  const from =
    maps.length > 1 ? `${maps.slice(0, -1).join(", ")} and ${maps[maps.length - 1]}` : maps[0];
  write(
    INDEX_FILE,
    [
      "---",
      'okf_version: "0.3"',
      `title: ${quoted(KNOWLEDGE_BASE_TITLE)}`,
      `description: ${quoted(`Imported from ${from}.`)}`,
      ...(license ? [`license: ${quoted(license)}`] : []),
      "---",
      "",
      "# Types",
      "",
      ...order.map(
        (folder) =>
          `* [${typeOf(folder)}](${folder}/${INDEX_FILE}) - ${folders
            .get(folder)!
            .map((e) => e.title)
            .join(", ")}`,
      ),
      "",
    ].join("\n"),
  );

  return { state: "done", counts, findings, map: mapFile };
}
