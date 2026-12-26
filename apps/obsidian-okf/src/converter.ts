import path from "node:path";
import yaml from "js-yaml";
import { bodyFacts, bodyWithoutTitle, parseBody } from "@okfmono/okf/markdown";
import { slugify } from "@okfmono/okf/slug";
import {
  type Converter,
  type FileContent,
  ProducerError,
} from "@okfmono/okf-producer/converter";
import { SCP_KEY, SCP_VERSIONS, isUrn, urnKey } from "@okfmono/okf-scp/scp";
import { convertBody, hrefTo } from "./body.ts";
import { type Config, configOf, typeOf } from "./config.ts";
import { isMap, withStructure } from "./map.ts";
import { ORIGIN_KEY, convertProperties, titleIn } from "./properties.ts";
import { descriptionOf, provenanceOf } from "./provenance.ts";
import { type Note, type Report, readVault } from "./vault.ts";

/** The converter from a vault of Obsidian to one bundle of OKF. */

const OKF_VERSION = "0.3";

const NAME = "obsidian-okf";
const VERSION = "0.2.0";

/** A page: its front matter and its text. */
function pageText(data: Record<string, unknown>, body: string): string {
  const block = yaml.dump(data, { schema: yaml.CORE_SCHEMA, lineWidth: -1, noRefs: true });
  return `---\n${block}---\n\n${body.replace(/^\s*\n/, "").trimEnd()}\n`;
}

const label = (text: string) => text.replace(/([\\[\]])/g, "\\$1");
const compare = new Intl.Collator("en", { numeric: true }).compare;

type Entry = { title: string; description: string | null };

/** The key of the root index with the properties of the indexes below it, by their file. */
const INDEXES_KEY = "x-origin-index-properties";

/** OKF reads a front matter up to 64 KB; the other keys of the root need little of it. */
const INDEXES_LIMIT = 48 * 1024;

/** The `index.md` a folder has in the vault, converted. */
type OwnIndex = Entry & { body: string };

/** The addresses the links of a text lead to, as files or folders of the bundle. */
function linkedFrom(dir: string, body: string): Set<string> {
  const { links } = bodyFacts(body);
  return new Set(
    links.map((l) => {
      let way = l.value.replace(/[#?].*/, "");
      try {
        way = decodeURIComponent(way);
      } catch {
        // It stays as it is and leads nowhere.
      }
      return path.posix.normalize(path.posix.join(dir, way)).replace(/\/$/, "");
    }),
  );
}

/**
 * The `index.md` of every folder with notes in it or below, with links to
 * both. One the vault has keeps its text and gets the links it lacks.
 */
function indexes(
  pages: ReadonlyMap<string, Entry & { first: boolean }>,
  own: ReadonlyMap<string, OwnIndex>,
  root: Record<string, unknown>,
): Record<string, string> {
  const folders = new Map<string, { folders: Set<string>; pages: string[] }>();
  const folder = (dir: string) => {
    let f = folders.get(dir);
    if (!f) {
      folders.set(dir, (f = { folders: new Set(), pages: [] }));
      if (dir !== ".") folder(path.posix.dirname(dir)).folders.add(dir);
    }
    return f;
  };
  folder(".");
  for (const file of pages.keys()) folder(path.posix.dirname(file)).pages.push(file);
  for (const file of own.keys()) folder(path.posix.dirname(file));

  const files: Record<string, string> = {};
  for (const [dir, { folders: below, pages: here }] of folders) {
    const file = path.posix.join(dir, "index.md");
    const given = own.get(file);
    const known = given ? linkedFrom(dir, given.body) : new Set<string>();
    const list = [
      ...[...below]
        .filter((d) => !known.has(d) && !known.has(`${d}/index.md`))
        .map((d) => ({
          first: false,
          file: `${d}/index.md`,
          title: path.posix.basename(d),
          description: null,
          ...own.get(`${d}/index.md`),
        }))
        .sort((a, b) => compare(a.title, b.title)),
      ...here
        .filter((f) => !known.has(f))
        .map((f) => ({ file: f, ...pages.get(f)! }))
        .sort((a, b) => compare(a.title, b.title)),
    ]
      // What was the index of the folder in the vault leads the list.
      .sort((a, b) => Number(b.first) - Number(a.first))
      .map(({ title, file: to, description }) => {
        const text = description ? ` - ${description.replace(/\s+/g, " ")}` : "";
        return `* [${label(title)}](${hrefTo(file, to)})${text}`;
      });
    const text = [given?.body.trim(), list.join("\n")].filter(Boolean).join("\n\n");
    const title = given?.title ?? path.posix.basename(dir);
    files[file] = dir === "." ? pageText(root, text) : `# ${title}\n\n${text}\n`;
  }
  return files;
}

/** The first heading of a text when it stands at its start, as the title of an index. */
function headingAtStart(body: string): string | null {
  const [first] = parseBody(body).children;
  if (first?.type !== "heading" || first.depth !== 1) return null;
  const text = first.children.map((n) => ("value" in n ? n.value : "")).join("");
  return first.children.every((n) => n.type === "text") && text.trim() ? text.trim() : null;
}

/**
 * The front matter of the root index, the only index that may have one. It
 * holds what the indexes of the vault said in their properties, since OKF
 * lets the root carry keys with `x-` for the whole bundle.
 */
function rootOf(
  own: OwnIndex | undefined,
  ofIndexes: Record<string, Record<string, unknown>>,
  config: Config,
  report: Report,
): Record<string, unknown> {
  const { "index.md": data = {}, ...below } = ofIndexes;
  const root: Record<string, unknown> = { okf_version: OKF_VERSION, title: own?.title };
  if (own?.description) root.description = own.description;
  if (typeof data.license === "string" && data.license.trim()) root.license = data.license;
  for (const [key, value] of Object.entries(data)) {
    if (key.startsWith("x-") && key !== ORIGIN_KEY && key !== INDEXES_KEY) root[key] = value;
  }
  if (config.index.properties === "drop") {
    for (const [file, properties] of Object.entries(ofIndexes)) {
      const names = Object.keys(properties).filter(
        (k) => !["title", "description"].includes(k),
      );
      if (names.length > 0) report(`its properties were left out: ${names.join(", ")}`, file);
    }
    return root;
  }
  if (Object.keys(data).length > 0) root[ORIGIN_KEY] = data;
  if (Object.keys(below).length > 0) {
    if (Buffer.byteLength(yaml.dump(below)) <= INDEXES_LIMIT) root[INDEXES_KEY] = below;
    else report(`the properties of ${Object.keys(below).length} indexes are too long to keep`);
  }
  return root;
}

export const obsidian: Converter = {
  name: NAME,
  version: VERSION,
  layout: "bundle",
  async convert(source, options) {
    const { report } = options;
    const config = configOf(source);
    const vault = readVault(source, config, report);
    if (vault.notes.length === 0) {
      if (config.convert === "all") return [];
      throw new ProducerError("No note of the vault carries a mark, so there is no bundle.");
    }
    const id = options.id ?? slugify(source.name);
    if (!id) {
      throw new ProducerError(`The vault "${source.name}" needs an --id for its address.`);
    }

    const dataOf = (n: Note) => (n.frontMatter.state === "ok" ? n.frontMatter.data : {});
    const titleOf = (n: Note) =>
      titleIn(dataOf(n), (n.isIndex && headingAtStart(n.frontMatter.body)) || n.name);
    const author = options.author ?? config.provenance.author ?? `${NAME}/${VERSION}`;
    const files: Record<string, FileContent> = {};
    const pages = new Map<string, Entry & { first: boolean }>();
    const own = new Map<string, OwnIndex>();
    /** The properties of the notes that stay an index, by their file in the bundle. */
    const ofIndexes: Record<string, Record<string, unknown>> = {};
    const linked = new Set<string>();
    /** The notes by their concept id, to find a copy that brought the id along. */
    const ids = new Map<string, string>();
    for (const note of vault.notes) {
      if (note.frontMatter.state === "unreadable") {
        report(`its properties were not read: ${note.frontMatter.reason}`, note.path);
      }
      const reportHere = (t: string) => report(t, note.path);
      const text = convertBody(note.frontMatter.body, { note, vault, report, titleOf });
      for (const f of text.files) linked.add(f);
      // Its title stands above the page already.
      const body = bodyWithoutTitle(text.body, titleOf(note));
      const description = descriptionOf(config, dataOf(note), body);
      if (note.isIndex) {
        own.set(note.file, { title: titleOf(note), description, body });
        if (Object.keys(dataOf(note)).length > 0) ofIndexes[note.file] = dataOf(note);
        continue;
      }
      const { provenance, files: named } = provenanceOf({
        config,
        note,
        data: dataOf(note),
        vault,
        author,
        titleOf,
        report: reportHere,
      });
      for (const f of named) linked.add(f);
      const data = convertProperties(dataOf(note), {
        name: note.name,
        type: typeOf(config, note.path, dataOf(note).type),
        tags: text.tags,
        description,
        provenance,
        report: reportHere,
      });
      const concept = (data[SCP_KEY] as { id?: unknown } | undefined)?.id;
      if (isUrn(concept)) {
        const twin = ids.get(urnKey(concept));
        if (twin) report(`has the same okf-id as ${twin}, perhaps as a copy of it`, note.path);
        else ids.set(urnKey(concept), note.path);
      }
      files[note.file] = pageText(
        data,
        isMap(data.type) ? withStructure(body, reportHere) : body,
      );
      pages.set(note.file, {
        title: titleOf(note),
        description: typeof data.description === "string" ? data.description : null,
        first: /(^|\/)index\.md$/i.test(note.path),
      });
    }
    // Only what a note shows or links: a file nobody names may be there by accident.
    for (const f of linked) files[f] = source.copy(f);
    const unused = vault.others.filter((f) => !linked.has(f.path)).length;
    if (unused > 0) report(`${unused} files that no note links were left out`);

    const root = rootOf(own.get("index.md"), ofIndexes, config, report);
    root.title = options.title ?? root.title ?? source.name;
    if (ids.size > 0) {
      root[SCP_KEY] = { ...(root[SCP_KEY] as object), profile: SCP_VERSIONS.at(-1) };
    }
    Object.assign(files, indexes(pages, own, root));
    const changedAt = source.files
      .map((f) => f.changedAt)
      .sort()
      .at(-1);
    return [{ id, files, changedAt }];
  },
};
