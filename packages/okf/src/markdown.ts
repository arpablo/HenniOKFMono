import type { Definition, Heading, Nodes, Root } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { toString } from "mdast-util-to-string";
import { gfm } from "micromark-extension-gfm";
import { WARNING_INFO, type WarningResult, parseWarning, warningText } from "./warning-block";

/**
 * The body of a page as a Markdown tree, read as the page shows it:
 * CommonMark with the extensions of GFM (OKF §4.2). The tree serves the
 * index: links (inline and reference-style, §6.1), images, footnotes,
 * warning blocks, headings, the section `Computation` and the plain
 * text. The page itself is rendered with react-markdown. Pure.
 */

export function parseBody(body: string): Root {
  return fromMarkdown(body, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
}

export type Located = { value: string; line: number | null };

export type FencedBlock = { lang: string | null; code: string; line: number | null };

export type BodyFacts = {
  /** Every link target, inline and reference-style, in the order of the text. */
  links: Located[];
  /** Every image source, inline and reference-style. */
  images: Located[];
  /** The labels of footnote references, as written (case-sensitive), in order. */
  footnoteRefs: Located[];
  /** The labels of footnote definitions, as written. */
  footnoteDefs: Located[];
  /** Every block `warning` with its result. */
  warnings: Array<{ result: WarningResult; line: number | null; content: string }>;
  /** The text of the first heading of level 1, or null. */
  firstHeading: string | null;
  /** The headings of level 2 with their line, for `log.md`. */
  level2: Located[];
  /** The section `Computation`: whether there is one, and its fenced code blocks. */
  computation: { found: boolean; blocks: FencedBlock[] };
  /**
   * The plain text for the search: per block its text,
   * separated by spaces; a warning as signal word, title and message; no
   * other code block.
   */
  text: string;
  /** The same without the first heading of level 1, for a page whose title came from it. */
  textWithoutHeading: string;
  /** The content of the code blocks that are no warning, for the search in `docs/`. */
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
    warnings: [],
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
        facts.images.push({ value: n.url, line: lineOf(n) });
        break;
      case "imageReference": {
        const d = definitions.get(n.identifier);
        if (d) facts.images.push({ value: d.url, line: lineOf(n) });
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
    // A warning goes into the plain text with signal word, title and
    // message, without the names of the fields and without paths.
    if (!inBlock && n.type === "code" && n.lang === WARNING_INFO) {
      const result = parseWarning(n.value);
      facts.warnings.push({ result, line: lineOf(n), content: n.value });
      if (result.ok) {
        parts.push(warningText(result.warning));
        return;
      }
    }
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
 * code and raw HTML as they stand (the renderer shows raw HTML as text), a
 * warning as signal word, title and message. The
 * heading that became the title is left out. For `get_page` with
 * `format: "text"`.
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
        if (n.lang === WARNING_INFO) {
          const r = parseWarning(n.value);
          if (r.ok) {
            blocks.push(prefix + warningText(r.warning));
            return;
          }
        }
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
