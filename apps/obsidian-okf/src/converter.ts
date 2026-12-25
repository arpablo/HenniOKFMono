import path from "node:path";
import yaml from "js-yaml";
import { bodyWithoutTitle } from "@okfmono/okf/markdown";
import { slugify } from "@okfmono/okf/slug";
import {
  type Converter,
  type FileContent,
  ProducerError,
} from "@okfmono/okf-producer/converter";
import { SCP_KEY, SCP_VERSIONS, isUrn, urnKey } from "@okfmono/okf-scp/scp";
import { convertBody } from "./body.ts";
import { convertProperties, titleIn } from "./properties.ts";
import { type Note, readVault } from "./vault.ts";

/** The converter from a vault of Obsidian to one bundle of OKF. */

const OKF_VERSION = "0.3";

/** A page: its front matter and its text. */
function pageText(data: Record<string, unknown>, body: string): string {
  const block = yaml.dump(data, { schema: yaml.CORE_SCHEMA, lineWidth: -1, noRefs: true });
  return `---\n${block}---\n\n${body.replace(/^\s*\n/, "").trimEnd()}\n`;
}

const label = (text: string) => text.replace(/([\\[\]])/g, "\\$1");
const compare = new Intl.Collator("en", { numeric: true }).compare;

type Entry = { title: string; href: string; description: string | null };

/** The `index.md` of every folder with notes in it or below, with links to both. */
function indexes(
  pages: ReadonlyMap<string, { title: string; description: string | null }>,
  root: Record<string, unknown>,
): Record<string, string> {
  const folders = new Map<string, { folders: Set<string>; pages: Entry[] }>();
  const folder = (dir: string) => {
    let f = folders.get(dir);
    if (!f) {
      folders.set(dir, (f = { folders: new Set(), pages: [] }));
      if (dir !== ".") folder(path.posix.dirname(dir)).folders.add(path.posix.basename(dir));
    }
    return f;
  };
  folder(".");
  for (const [file, page] of pages) {
    folder(path.posix.dirname(file)).pages.push({
      ...page,
      href: encodeURIComponent(path.posix.basename(file)),
    });
  }
  const files: Record<string, string> = {};
  for (const [dir, { folders: below, pages: here }] of folders) {
    const list = [
      ...[...below].sort(compare).map((name) => ({
        title: name,
        href: `${encodeURIComponent(name)}/index.md`,
        description: null,
      })),
      ...here.sort((a, b) => compare(a.title, b.title)),
    ].map(({ title, href, description }) => {
      const safe = href.replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
      return `* [${label(title)}](${safe})${description ? ` - ${description.replace(/\s+/g, " ")}` : ""}`;
    });
    const text = `${list.join("\n")}\n`;
    if (dir === ".") files["index.md"] = pageText(root, text);
    else files[`${dir}/index.md`] = `# ${path.posix.basename(dir)}\n\n${text}`;
  }
  return files;
}

export const obsidian: Converter = {
  name: "obsidian-okf",
  version: "0.1.0",
  layout: "bundle",
  async convert(source, options) {
    const { report } = options;
    const vault = readVault(source, report);
    if (vault.notes.length === 0) return [];
    const id = options.id ?? slugify(source.name);
    if (!id) {
      throw new ProducerError(`The vault "${source.name}" needs an --id for its address.`);
    }

    const dataOf = (n: Note) => (n.frontMatter.state === "ok" ? n.frontMatter.data : {});
    const titleOf = (n: Note) => titleIn(dataOf(n), n.name);
    const files: Record<string, FileContent> = {};
    const pages = new Map<string, { title: string; description: string | null }>();
    const linked = new Set<string>();
    /** The notes by their concept id, to find a copy that brought the id along. */
    const ids = new Map<string, string>();
    for (const note of vault.notes) {
      if (note.frontMatter.state === "unreadable") {
        report(`its properties were not read: ${note.frontMatter.reason}`, note.path);
      }
      const text = convertBody(note.frontMatter.body, { note, vault, report, titleOf });
      const data = convertProperties(dataOf(note), {
        name: note.name,
        tags: text.tags,
        changedAt: note.changedAt,
        author: options.author,
        report: (t) => report(t, note.path),
      });
      const concept = (data[SCP_KEY] as { id?: unknown } | undefined)?.id;
      if (isUrn(concept)) {
        const twin = ids.get(urnKey(concept));
        if (twin) report(`has the same okf-id as ${twin}, perhaps as a copy of it`, note.path);
        else ids.set(urnKey(concept), note.path);
      }
      // Its title stands above the page already.
      files[note.file] = pageText(data, bodyWithoutTitle(text.body, titleOf(note)));
      pages.set(note.file, {
        title: titleOf(note),
        description: typeof data.description === "string" ? data.description : null,
      });
      for (const f of text.files) linked.add(f);
    }
    // Only what a note shows or links: a file nobody names may be there by accident.
    for (const f of linked) files[f] = source.copy(f);
    const others = source.files.filter((f) => !/\.(md|canvas|base|excalidraw)$/i.test(f.path));
    const unused = others.filter((f) => !linked.has(f.path)).length;
    if (unused > 0) report(`${unused} files that no note links were left out`);

    const root = {
      okf_version: OKF_VERSION,
      title: options.title ?? source.name,
      ...(ids.size > 0 ? { [SCP_KEY]: { profile: SCP_VERSIONS.at(-1) } } : {}),
    };
    Object.assign(files, indexes(pages, root));
    const changedAt = source.files
      .map((f) => f.changedAt)
      .sort()
      .at(-1);
    return [{ id, files, changedAt }];
  },
};
