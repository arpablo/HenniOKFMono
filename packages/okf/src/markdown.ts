import type { Definition, Heading, Image, ImageReference, Nodes, Root } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { toString } from "mdast-util-to-string";
import { gfm } from "micromark-extension-gfm";
import { slugify } from "./slug.ts";

/**
 * The body of a page as a Markdown tree, read as the page shows it:
 * CommonMark with the extensions of GFM (OKF §4.2). The tree serves the
 * index: links (inline and reference-style, §6.1), images, footnotes,
 * headings, the section `Computation` and the plain
 * text. The page itself is rendered with react-markdown. Pure.
 */

export function parseBody(body: string): Root {
  return fromMarkdown(body, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
}

export type Located = { value: string; line: number | null };

/** An image as a body names it. */
export type BodyImage = Located & {
  /** Its alternative text, empty when there is none. */
  alt: string;
  /** Its offset into the body. */
  start: number;
};

export type FencedBlock = { lang: string | null; code: string; line: number | null };

export type BodyFacts = {
  /** Every link target, inline and reference-style, in the order of the text. */
  links: Located[];
  /** Every image source, inline and reference-style. */
  images: BodyImage[];
  /** The labels of footnote references, as written (case-sensitive), in order. */
  footnoteRefs: Located[];
  /** The labels of footnote definitions, as written. */
  footnoteDefs: Located[];
  /** The text of the first heading of level 1, or null. */
  firstHeading: string | null;
  /** The headings of level 2 with their line, for `log.md`. */
  level2: Located[];
  /** The section `Computation`: whether there is one, and its fenced code blocks. */
  computation: { found: boolean; blocks: FencedBlock[] };
  /**
   * The plain text for the search: per block its text,
   * separated by spaces; no code block.
   */
  text: string;
  /** The same without the first heading of level 1, for a page whose title came from it. */
  textWithoutHeading: string;
  /** The content of the code blocks. */
  code: string;
};

/** Blocks whose text goes into the plain text as a whole. */
const BLOCKS = new Set(["paragraph", "heading", "tableCell"]);

/** Whether a code node is fenced (``` or ~~~), not indented. */
function isFenced(node: Nodes, body: string): boolean {
  const start = node.position?.start.offset;
  if (start === undefined) return false;
  return /^[ \t]*(```|~~~)/.test(body.slice(start, start + 16));
}

/**
 * The facts of a body. `firstLine` is the line of the file on which the body
 * starts, so that lines name the file, not the body.
 */
export function bodyFacts(body: string, firstLine = 1): BodyFacts {
  const tree = parseBody(body);
  const lineOf = (n: Nodes): number | null =>
    n.position ? n.position.start.line + firstLine - 1 : null;
  const imageOf = (n: Image | ImageReference, value: string): BodyImage => ({
    value,
    line: lineOf(n),
    alt: n.alt ?? "",
    start: n.position?.start.offset ?? 0,
  });

  const definitions = new Map<string, Definition>();
  const collectDefinitions = (n: Nodes) => {
    if (n.type === "definition" && !definitions.has(n.identifier))
      definitions.set(n.identifier, n);
    if ("children" in n) for (const c of n.children) collectDefinitions(c);
  };
  collectDefinitions(tree);

  const facts: BodyFacts = {
    links: [],
    images: [],
    footnoteRefs: [],
    footnoteDefs: [],
    firstHeading: null,
    level2: [],
    computation: { found: false, blocks: [] },
    text: "",
    textWithoutHeading: "",
    code: "",
  };
  const parts: string[] = [];
  const codeParts: string[] = [];
  /** The index in `parts` of the first heading of level 1, or -1. */
  let headingPart = -1;

  const walk = (n: Nodes, inBlock: boolean) => {
    switch (n.type) {
      case "link":
        facts.links.push({ value: n.url, line: lineOf(n) });
        break;
      case "linkReference": {
        const d = definitions.get(n.identifier);
        if (d) facts.links.push({ value: d.url, line: lineOf(n) });
        break;
      }
      case "image":
        facts.images.push(imageOf(n, n.url));
        break;
      case "imageReference": {
        const d = definitions.get(n.identifier);
        if (d) facts.images.push(imageOf(n, d.url));
        break;
      }
      case "footnoteReference":
        facts.footnoteRefs.push({ value: n.label ?? n.identifier, line: lineOf(n) });
        break;
      case "footnoteDefinition":
        facts.footnoteDefs.push({ value: n.label ?? n.identifier, line: lineOf(n) });
        break;
      case "heading":
        if (n.depth === 1 && facts.firstHeading === null) {
          facts.firstHeading = toString(n, { includeHtml: false }).trim() || null;
        }
        if (n.depth === 2) {
          facts.level2.push({
            value: toString(n, { includeHtml: false }).trim(),
            line: lineOf(n),
          });
        }
        break;
    }
    let block = inBlock;
    if (!inBlock && n.type === "code") {
      if (n.value.trim()) codeParts.push(n.value.trim());
      return;
    }
    if (!inBlock && BLOCKS.has(n.type)) {
      const text = toString(n, { includeHtml: false }).trim();
      if (text) {
        if (n.type === "heading" && n.depth === 1 && headingPart === -1) {
          headingPart = parts.length;
        }
        parts.push(text);
      }
      block = true;
    }
    if ("children" in n) for (const c of n.children) walk(c, block);
  };
  walk(tree, false);

  // The section Computation: from its heading to the next heading of the
  // same or a higher level, at any ATX level. The first such section
  // counts.
  const top = tree.children;
  const start = top.findIndex(
    (n) => n.type === "heading" && toString(n, { includeHtml: false }).trim() === "Computation",
  );
  if (start !== -1) {
    facts.computation.found = true;
    const depth = (top[start] as Heading).depth;
    for (let i = start + 1; i < top.length; i++) {
      const n = top[i];
      if (n.type === "heading" && n.depth <= depth) break;
      const visit = (m: Nodes) => {
        if (m.type === "code" && isFenced(m, body)) {
          facts.computation.blocks.push({
            lang: m.lang ?? null,
            code: m.value,
            line: lineOf(m),
          });
        }
        if ("children" in m) for (const c of m.children) visit(c);
      };
      visit(n);
    }
  }

  const join = (list: string[]) => list.join(" ").replace(/\s+/g, " ").trim();
  facts.text = join(parts);
  facts.textWithoutHeading = join(parts.filter((_, i) => i !== headingPart));
  facts.code = join(codeParts);
  return facts;
}

/**
 * The first heading of level 1 of a body when it is the title of the page,
 * as offsets into the body; else null. That heading became the title (or
 * repeats it) and is left out where the title stands already.
 */
function titleHeading(tree: Root, title: string): { start: number; end: number } | null {
  let found: Heading | null = null;
  const visit = (n: Nodes) => {
    if (found) return;
    if (n.type === "heading" && n.depth === 1) {
      found = n;
      return;
    }
    if ("children" in n) for (const c of n.children) visit(c);
  };
  visit(tree);
  const h = found as Heading | null;
  if (!h || toString(h, { includeHtml: false }).trim() !== title) return null;
  const start = h.position?.start.offset;
  const end = h.position?.end.offset;
  return start === undefined || end === undefined ? null : { start, end };
}

/**
 * The Markdown body without the heading that became the title, as the MCP
 * tool `get_page` gives it with `format: "markdown"`. Everything else stays
 * as written, links included.
 */
export function bodyWithoutTitle(body: string, title: string): string {
  const at = titleHeading(parseBody(body), title);
  if (!at) return body;
  return (body.slice(0, at.start) + body.slice(at.end)).replace(/^\s*\n/, "");
}

/**
 * The visible text of a body as on the website, one block per paragraph:
 * headings, paragraphs, list items with a dash, table rows with their cells,
 * code and raw HTML as they stand (the renderer shows raw HTML as text). The
 * heading that became the title is left out.
 */
export function visibleText(body: string, title: string): string {
  const tree = parseBody(body);
  const skip = titleHeading(tree, title);
  const blocks: string[] = [];
  const text = (n: Nodes) => toString(n, { includeHtml: false }).replace(/\s+/g, " ").trim();
  const walk = (n: Nodes, prefix: string) => {
    switch (n.type) {
      case "heading":
        if (skip && n.position?.start.offset === skip.start) return;
        if (text(n)) blocks.push(prefix + text(n));
        return;
      case "paragraph":
        if (text(n)) blocks.push(prefix + text(n));
        return;
      case "code": {
        if (n.value.trim()) blocks.push(n.value);
        return;
      }
      case "table":
        for (const row of n.children) {
          blocks.push(prefix + row.children.map((c) => text(c)).join(" | "));
        }
        return;
      case "listItem": {
        const before = blocks.length;
        for (const c of n.children) walk(c, "");
        const item = blocks.splice(before).join(" ");
        if (item) blocks.push(`${prefix}- ${item}`);
        return;
      }
      case "footnoteDefinition": {
        const before = blocks.length;
        for (const c of n.children) walk(c, "");
        blocks.push(`[^${n.label ?? n.identifier}]: ${blocks.splice(before).join(" ")}`);
        return;
      }
      case "html":
        if (n.value.trim()) blocks.push(prefix + n.value.trim());
        return;
      case "definition":
      case "thematicBreak":
        return;
    }
    if ("children" in n) for (const c of n.children) walk(c, prefix);
  };
  walk(tree, "");
  return blocks.join("\n\n");
}

/** The ID of a heading on a page: the slug of its text. */
export function headingId(text: string): string {
  return slugify(text, 0) || "section";
}

/** A section of a body: a heading of the top level with what stands under it. */
export type Section = {
  /** The ID of its heading as the page shows it; a repeated one counts up (`-2`). */
  id: string;
  /** The words of its heading as the page shows them, without markup. */
  heading: string;
  /** The level of the heading as written, 1 to 6. */
  depth: number;
  /** The line of the body on which the heading stands, 1-based. */
  line: number;
  /** Offsets into the body: from the heading to the next one of its level or above. */
  start: number;
  end: number;
};

/**
 * The sections of a body, in the order of the text. The IDs are those the
 * page gives its headings: the heading that became the title has none and is
 * left out.
 */
export function sections(body: string, title: string): Section[] {
  const tree = parseBody(body);
  const skip = titleHeading(tree, title);
  const given = new Map<string, number>();
  const idOf = (h: Heading) => {
    const base = headingId(toString(h, { includeHtml: false }));
    const n = given.get(base) ?? 0;
    given.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  };
  const ids = new Map<Heading, string>();
  const visit = (n: Nodes) => {
    if (n.type === "heading" && n.position?.start.offset !== skip?.start) ids.set(n, idOf(n));
    if ("children" in n) for (const c of n.children) visit(c);
  };
  visit(tree);
  const top = tree.children;
  const found: Section[] = [];
  top.forEach((n, i) => {
    if (n.type !== "heading" || !ids.has(n) || !n.position) return;
    const next = top.slice(i + 1).find((m) => m.type === "heading" && m.depth <= n.depth);
    found.push({
      id: ids.get(n)!,
      heading: toString(n, { includeHtml: false, includeImageAlt: false })
        .replace(/\s+/g, " ")
        .trim(),
      depth: n.depth,
      line: n.position.start.line,
      start: n.position.start.offset ?? 0,
      end: next?.position?.start.offset ?? body.length,
    });
  });
  return found;
}
