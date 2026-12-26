import path from "node:path";
import { headingId, parseBody, sections } from "@okfmono/okf/markdown";
import { isImage } from "@okfmono/okf/media";
import { LINK_SCHEMES } from "@okfmono/okf/resolve";
import type { SourceFile } from "@okfmono/okf-producer/converter";
import type { Note, Report, Vault } from "./vault.ts";

/**
 * The text of a note in the Markdown that every reader knows. What Obsidian
 * adds is found in the text as written, outside of code and formulas, and
 * replaced in its place. Everything else stays byte for byte.
 */

type Range = { start: number; end: number };
type Edit = Range & { text: string };

/** A node of the tree of a body, as far as this module looks at it. */
type Node = {
  type: string;
  value?: string;
  url?: string;
  title?: string | null;
  alt?: string | null;
  label?: string | null;
  lang?: string | null;
  position?: { start: { offset?: number }; end: { offset?: number } };
  children?: Node[];
};

function walk(node: Node, visit: (n: Node, at: Range) => void): void {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  if (start !== undefined && end !== undefined) visit(node, { start, end });
  for (const child of node.children ?? []) walk(child, visit);
}

const inside = (r: Range, list: readonly Range[]) =>
  list.some((o) => r.start < o.end && o.start < r.end);

function rangesOf(body: string, pattern: RegExp): Range[] {
  return [...body.matchAll(pattern)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
  }));
}

/** Code and formulas: nothing in them is markup of Obsidian. */
function literal(body: string): { code: Range[]; formulas: Range[] } {
  const ranges: Range[] = [];
  walk(parseBody(body) as Node, (n, at) => {
    if (n.type === "code" || n.type === "inlineCode") ranges.push(at);
  });
  const formulas = [
    ...rangesOf(body, /\$\$[\s\S]*?\$\$/g),
    // As Obsidian reads it: no space inside the signs, no digit after them, so that prices stay prices.
    ...rangesOf(body, /(?<![\\$])\$(?=[^\s$])[^$\n]*?(?<=[^\s\\])\$(?![\d$])/g),
  ];
  return { code: ranges, formulas: formulas.filter((f) => !inside(f, ranges)) };
}

/** Applies edits that do not overlap; of two that do, the first of the list counts. */
function apply(body: string, edits: Edit[]): string {
  const kept: Edit[] = [];
  for (const e of edits) if (!inside(e, kept)) kept.push(e);
  let out = body;
  for (const e of kept.sort((a, b) => b.start - a.start)) {
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
  }
  return out;
}

/** Takes out what Obsidian never shows a reader: `%%comments%%` and those of HTML. */
function withoutComments(body: string): string {
  const { code: blocks, formulas } = literal(body);
  const code = [...blocks, ...formulas];
  const edits: Edit[] = [];
  // A comment that is not closed runs to the end of the note.
  let open: number | null = null;
  for (const m of body.matchAll(/%%/g)) {
    const at = { start: m.index, end: m.index + 2 };
    if (open === null) {
      if (!inside(at, code)) open = at.start;
    } else {
      edits.push({ start: open, end: at.end, text: "" });
      open = null;
    }
  }
  if (open !== null) edits.push({ start: open, end: body.length, text: "" });
  for (const r of rangesOf(body, /<!--[\s\S]*?(?:-->|$(?![\s\S]))/g)) {
    if (!inside(r, code)) edits.push({ ...r, text: "" });
  }
  return apply(body, edits);
}

/** The kinds of callout of Obsidian as the five alerts of GitHub, which the viewer draws. */
const ALERTS: Record<string, string> = {
  tip: "TIP",
  hint: "TIP",
  success: "TIP",
  check: "TIP",
  done: "TIP",
  important: "IMPORTANT",
  warning: "WARNING",
  attention: "WARNING",
  caution: "CAUTION",
  danger: "CAUTION",
  error: "CAUTION",
  bug: "CAUTION",
  failure: "CAUTION",
  fail: "CAUTION",
  missing: "CAUTION",
};

/** A callout: the quote signs, the kind, the sign for folding, the title. */
const CALLOUT = /^([ \t]*(?:>[ \t]*)+)\[!([^\]\n]+)\][+-]?[ \t]*(.*?)[ \t]*$/gm;

/** Languages of code blocks that a plugin of Obsidian runs. */
const QUERIES = ["dataview", "dataviewjs", "tasks", "query", "base", "tracker", "button"];

/** The text of a link, so that no sign in it ends the link. */
const label = (text: string) => text.replace(/([\\[\]])/g, "\\$1");

/** A path as the destination of a link: relative, each part encoded. */
export function hrefTo(from: string, to: string): string {
  const way = path.posix.relative(path.posix.dirname(from), to);
  return way
    .split("/")
    .map((part) =>
      encodeURIComponent(part).replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`),
    )
    .join("/");
}

const isNote = (f: Note | SourceFile): f is Note => "file" in f;

/** The tags of a text without comments, outside of its code and formulas. */
function tagsBeside(body: string, code: readonly Range[]): string[] {
  const tags: string[] = [];
  for (const m of body.matchAll(/(?<=^|\s)#([\p{L}\p{N}\p{Extended_Pictographic}_/-]+)/gmu)) {
    const at = { start: m.index, end: m.index + m[0].length };
    if (/^\d+$/.test(m[1]) || inside(at, code)) continue;
    tags.push(m[1].replace(/\/+$/, ""));
  }
  return tags;
}

/** The tags in the text of a note, without `#`. */
export function tagsInText(raw: string): string[] {
  const body = withoutComments(raw);
  const { code, formulas } = literal(body);
  return tagsBeside(body, [...code, ...formulas]);
}

export type ConvertedBody = {
  body: string;
  /** The tags in the text, without `#`. */
  tags: string[];
  /** The files of the vault the text shows or links, which belong into the bundle. */
  files: string[];
};

export type BodyContext = {
  note: Note;
  vault: Vault;
  report: Report;
  /** The title of the page, whose heading has no address. */
  titleOf: (note: Note) => string;
};

export function convertBody(raw: string, context: BodyContext): ConvertedBody {
  const { note, vault, titleOf } = context;
  const report = (text: string) => context.report(text, note.path);
  const files = new Set<string>();
  const body = withoutComments(raw);
  const { code: blocks, formulas } = literal(body);
  const code = [...blocks, ...formulas];
  const edits: Edit[] = [];
  if (formulas.length > 0) report("its formulas are shown as text by the viewer");

  /** The part of an address after `#`; null when the page has no such place. */
  const fragmentOf = (target: Note, place: string): string | null => {
    const heading = place.split("#").filter(Boolean).at(-1)?.trim() ?? "";
    if (heading === "") return null;
    if (heading.startsWith("^")) {
      report(`a link to a paragraph of "${target.name}" leads to the page`);
      return null;
    }
    const id = headingId(heading);
    const text = target.frontMatter.body;
    if (sections(text, titleOf(target)).some((s) => s.id === id)) return id;
    if (id !== headingId(titleOf(target))) {
      report(`the heading "${heading}" of "${target.name}" was not found`);
    }
    return null;
  };

  /** Where a link leads in the bundle; null when the vault does not hold its target. */
  const hrefOf = (target: string, place: string) => {
    const found = target === "" ? note : vault.find(target, note.path);
    if (!found) {
      report(`"${target}" was not found`);
      return null;
    }
    if (!isNote(found)) {
      files.add(found.path);
      return { found, href: hrefTo(note.file, found.path), fragment: null };
    }
    const fragment = place ? fragmentOf(found, place) : null;
    const page = found === note && fragment ? "" : hrefTo(note.file, found.file);
    return { found, href: page + (fragment ? `#${fragment}` : ""), fragment };
  };

  // Links and embeds of Obsidian. In a table the bar before the text is escaped.
  for (const m of body.matchAll(/(!?)\[\[([^[\]\n]+?)\]\]/g)) {
    const at = { start: m.index, end: m.index + m[0].length };
    if (inside(at, code)) continue;
    const embed = m[1] === "!";
    const [address, ...more] = m[2].split(/\\?\|/);
    const shown = more.join("|").trim();
    const hash = address.indexOf("#");
    const target = (hash === -1 ? address : address.slice(0, hash)).trim();
    const place = hash === -1 ? "" : address.slice(hash + 1);
    const to = hrefOf(target, place);
    // As Obsidian writes it: `Note > Heading`.
    const parts = [target, ...place.split("#")].map((s) => s.replace(/^\^.*/, "").trim());
    const text = shown || parts.filter(Boolean).join(" > ") || titleOf(note);
    if (!to) {
      edits.push({ ...at, text: label(text) });
      continue;
    }
    const { found, href } = to;
    if (!isNote(found)) {
      if (embed && isImage(found.path)) {
        // `|300` and `|300x200` are a size, which Markdown does not know.
        const alt =
          /^\d+(x\d+)?$/.test(shown) || !shown ? path.posix.parse(target).name : shown;
        edits.push({ ...at, text: `![${label(alt)}](${href})` });
      } else edits.push({ ...at, text: `[${label(text)}](${href})` });
      continue;
    }
    if (!embed || found === note) {
      edits.push({ ...at, text: `[${label(text)}](${href})` });
      continue;
    }
    // An embed of OKF stands alone in its paragraph; elsewhere it is a link.
    const lineStart = body.lastIndexOf("\n", at.start - 1) + 1;
    const lineEnd =
      body.indexOf("\n", at.end) === -1 ? body.length : body.indexOf("\n", at.end);
    const alone =
      /^ {0,3}$/.test(body.slice(lineStart, at.start)) &&
      body.slice(at.end, lineEnd).trim() === "" &&
      (!place || to.fragment !== null);
    if (!alone) {
      report(`"${found.name}" is embedded within a text and became a link`);
      edits.push({ ...at, text: `[${label(text)}](${href})` });
      continue;
    }
    const before = lineStart === 0 || /\n[ \t]*\r?\n$/.test(body.slice(0, lineStart));
    const after = lineEnd === body.length || /^\n[ \t]*\r?(\n|$)/.test(body.slice(lineEnd));
    edits.push({
      ...at,
      text: `${before ? "" : "\n"}[${label(text)}](${href} "embed")${after ? "" : "\n"}`,
    });
  }

  // Links and images of Markdown, whose address Obsidian reads more freely than OKF.
  walk(parseBody(body) as Node, (n, at) => {
    if (n.type === "code" && n.lang && QUERIES.includes(n.lang.toLowerCase())) {
      report(`a block "${n.lang}" of a plugin stays as code`);
    }
    if (!["link", "image", "definition"].includes(n.type) || !n.url) return;
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(n.url)?.[1].toLowerCase();
    if (scheme || n.url.startsWith("//")) {
      if (scheme && !LINK_SCHEMES.includes(scheme)) {
        report(`a link with ${scheme}: is shown as text by the viewer`);
      }
      return;
    }
    let address: string;
    try {
      address = decodeURIComponent(n.url);
    } catch {
      address = n.url;
    }
    const hash = address.indexOf("#");
    const target = hash === -1 ? address : address.slice(0, hash);
    const to = hrefOf(target, hash === -1 ? "" : address.slice(hash + 1));
    const title = n.title ? ` "${n.title.replace(/(["\\])/g, "\\$1")}"` : "";
    if (n.type === "definition") {
      if (to) edits.push({ ...at, text: `[${n.label}]: ${to.href}${title}` });
      return;
    }
    if (n.type === "image") {
      const alt = label((n.alt ?? "").replace(/\|\d+(x\d+)?$/, ""));
      edits.push({ ...at, text: to ? `![${alt}](${to.href}${title})` : alt });
      return;
    }
    const first = n.children?.[0]?.position?.start.offset;
    const last = n.children?.at(-1)?.position?.end.offset;
    const text = first === undefined || last === undefined ? "" : body.slice(first, last);
    // Only the address is replaced, so that an image within the link is converted too.
    if (first === undefined || last === undefined || !to) edits.push({ ...at, text });
    else edits.push({ start: last, end: at.end, text: `](${to.href}${title})` });
  });

  for (const m of body.matchAll(CALLOUT)) {
    const at = { start: m.index, end: m.index + m[0].length };
    if (inside({ start: at.start, end: at.start + m[1].length + 1 }, code)) continue;
    const [, quote, kind, title] = m;
    const alert = ALERTS[kind.split("|")[0].trim().toLowerCase()] ?? "NOTE";
    if (!title) {
      edits.push({ ...at, text: `${quote}[!${alert}]` });
      continue;
    }
    // The title keeps its own links, so only what stands around it is written anew.
    const titleStart = at.start + m[0].lastIndexOf(title);
    edits.push({ start: at.start, end: titleStart, text: `${quote}[!${alert}]\n${quote}**` });
    edits.push({
      start: titleStart + title.length,
      end: at.end,
      text: `**\n${quote.trimEnd()}`,
    });
  }

  // The name of a paragraph for links to it, at the end of its line.
  for (const r of rangesOf(body, /[ \t]+\^[A-Za-z0-9-]+[ \t]*$|^\^[A-Za-z0-9-]+[ \t]*$/gm)) {
    if (!inside(r, code)) edits.push({ ...r, text: "" });
  }
  for (const m of body.matchAll(/==(?=\S)([^=\n]+?)(?<=\S)==/g)) {
    const [start, end] = [m.index, m.index + m[0].length];
    if (inside({ start, end }, code)) continue;
    edits.push({ start, end: start + 2, text: "**" }, { start: end - 2, end, text: "**" });
  }

  return { body: apply(body, edits), tags: tagsBeside(body, code), files: [...files] };
}
