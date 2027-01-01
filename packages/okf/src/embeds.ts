import type { Definition, Heading, Nodes, Paragraph } from "mdast";
import { toString } from "mdast-util-to-string";
import { cycles } from "./cycles.ts";
import type { LocalFinding } from "./findings.ts";
import type { embedsRules } from "./rules/embeds.ts";
import { bodyWithoutTitle, parseBody, sections } from "./markdown.ts";
import { resolve, type BundleFiles } from "./resolve.ts";

/**
 * Embeds: a page takes in the text of another concept of its bundle. An
 * embed is a link of OKF with the title `embed` that stands alone in its
 * paragraph:
 *
 *     [Hot surface](../safety/hazards/hot-surface.md "embed")
 *
 * Every other reader shows the link. A reader that resolves embeds sets the
 * body of the target in its place, or with a fragment the section under the
 * heading of that ID. Only a concept of the same bundle is embedded, at most
 * `EMBED_DEPTH` levels deep, and never a page that is being embedded
 * already: what cannot be embedded stays the link it is and becomes a
 * finding `embed-...`. Nothing is rejected and no bundle is changed.
 * Pure: it looks only at what it is given.
 */

/** The codes of its findings. */
export type EmbedCode = (typeof embedsRules)["rules"][number]["code"];

/** The title that makes a link an embed, read without regard to case. */
export const EMBED_TITLE = "embed";

/** How many levels of embeds are resolved; a deeper one stays a link. */
export const EMBED_DEPTH = 3;

export function isEmbedTitle(title: unknown): boolean {
  return typeof title === "string" && title.trim().toLowerCase() === EMBED_TITLE;
}

/** An embed as it stands in a body. */
export type Embed = {
  /** The target as written. */
  raw: string;
  /** The text of the link. */
  text: string;
  /** The line of the file, 1-based, or null. */
  line: number | null;
  /** The paragraph of the link as offsets into the body. */
  start: number;
  end: number;
  /** How far the paragraph is indented, as in a list item. */
  indent: number;
  /** The concept it embeds. */
  file: string;
  /** The ID of the heading whose section is embedded, or null for the whole page. */
  fragment: string | null;
};

/** An embed whose target the bundle does not have: the target as written and where its paragraph begins. */
export type BrokenEmbed = { raw: string; start: number };

/** What is wrong with a link that has the title of an embed. */
export type EmbedProblem = { code: EmbedCode; line: number | null; text: string };

/**
 * The embeds of a body that stands in `file`. A link with the title of an
 * embed that is none is a problem: it does not stand alone in its paragraph,
 * or it leads to no concept of the bundle. A broken link is the finding
 * `link-broken` already and no problem here; it stands in `broken`.
 */
export function bodyEmbeds(
  body: string,
  file: string,
  files: BundleFiles,
  isConcept: (file: string) => boolean,
  bodyLine = 1,
): { embeds: Embed[]; problems: EmbedProblem[]; broken: BrokenEmbed[] } {
  const tree = parseBody(body);
  const definitions = new Map<string, Definition>();
  const collect = (n: Nodes) => {
    if (n.type === "definition" && !definitions.has(n.identifier))
      definitions.set(n.identifier, n);
    if ("children" in n) for (const c of n.children) collect(c);
  };
  collect(tree);
  const lineOf = (n: Nodes) => (n.position ? n.position.start.line + bodyLine - 1 : null);
  /** The target of a link with the title of an embed, or null. */
  const targetOf = (n: Nodes): string | null => {
    if (n.type === "link") return isEmbedTitle(n.title) ? n.url : null;
    if (n.type === "linkReference") {
      const d = definitions.get(n.identifier);
      return d && isEmbedTitle(d.title) ? d.url : null;
    }
    return null;
  };
  const embeds: Embed[] = [];
  const problems: EmbedProblem[] = [];
  const broken: BrokenEmbed[] = [];
  const alone = (p: Paragraph): Nodes | null => {
    const parts = p.children.filter((c) => !(c.type === "text" && c.value.trim() === ""));
    return parts.length === 1 && targetOf(parts[0]) !== null ? parts[0] : null;
  };
  const walk = (n: Nodes, single: Nodes | null) => {
    const raw = targetOf(n);
    if (raw !== null) {
      if (n !== single) {
        problems.push({
          code: "embed-inline",
          line: lineOf(n),
          text: `The embed ${raw} does not stand alone in its paragraph; it stays a link.`,
        });
      }
      return;
    }
    if (n.type === "paragraph") {
      const link = alone(n);
      const at = n.position;
      if (link && at?.start.offset !== undefined && at.end.offset !== undefined) {
        const target = targetOf(link)!;
        const r = resolve(file, target, files);
        if (r.kind === "page" && isConcept(r.file)) {
          embeds.push({
            raw: target,
            text: toString(link),
            line: lineOf(n),
            start: at.start.offset,
            end: at.end.offset,
            indent: at.start.column - 1,
            file: r.file,
            fragment: r.fragment ?? null,
          });
        } else if (r.kind === "unresolved") {
          broken.push({ raw: target, start: at.start.offset });
        } else {
          problems.push({
            code: "embed-target",
            line: lineOf(n),
            text: `The embed ${target} leads to no concept of the bundle; it stays a link.`,
          });
        }
        return;
      }
    }
    if ("children" in n) for (const c of n.children) walk(c, single);
  };
  // A paragraph that is one embed is taken as a whole; any other link with
  // the title is one in running text.
  walk(tree, null);
  return { embeds, problems, broken };
}

/**
 * The text an embed sets in: the body of the target without the heading that
 * became its title, or the section under the heading with the ID `fragment`,
 * that heading included. Null when no heading has that ID.
 */
export function embedText(body: string, title: string, fragment: string | null): string | null {
  if (fragment === null) return bodyWithoutTitle(body, title);
  const section = sections(body, title).find((s) => s.id === fragment);
  return section ? body.slice(section.start, section.end).trimEnd() + "\n" : null;
}

/** Whether a reader that stands in `chain` (the page first) may set `target` in. */
export function mayEmbed(chain: readonly string[], target: string): boolean {
  return chain.length <= EMBED_DEPTH && !chain.includes(target);
}

/** The level of the heading of the top level under which an offset of a body stands; 0 for none. */
export function headingDepthAt(body: string, offset: number): number {
  let depth = 0;
  for (const n of parseBody(body).children) {
    if ((n.position?.start.offset ?? 0) >= offset) break;
    if (n.type === "heading") depth = n.depth;
  }
  return depth;
}

/** The highest level among the headings of a text (the smallest number), or null without one. */
export function topHeadingDepth(text: string): number | null {
  const depths = parseBody(text)
    .children.filter((n): n is Heading => n.type === "heading")
    .map((h) => h.depth);
  return depths.length > 0 ? Math.min(...depths) : null;
}

/** What the resolver needs of a page. */
export type EmbedSource = { body: string; title: string; concept: boolean };

/**
 * The body of a page with its embeds set in, as Markdown, for a reader that
 * is no browser. Each part that was set in stands between two comments that
 * name the file it comes from, so that what a page says and what it quotes
 * stay apart, and its links resolve from that file:
 *
 *     <!-- embed: safety/hazards/hot-surface.md -->
 *     ...
 *     <!-- /embed: safety/hazards/hot-surface.md -->
 */
export function resolvedBody(
  file: string,
  source: (file: string) => EmbedSource | null,
  files: BundleFiles,
): string {
  const fill = (text: string, from: string, chain: readonly string[]): string => {
    const { embeds } = bodyEmbeds(text, from, files, (f) => source(f)?.concept === true);
    let out = text;
    for (const e of [...embeds].reverse()) {
      const target = source(e.file);
      if (!target || !mayEmbed(chain, e.file)) continue;
      const part = embedText(target.body, target.title, e.fragment);
      if (part === null) continue;
      const name = e.fragment ? `${e.file}#${e.fragment}` : e.file;
      const inner = fill(part, e.file, [...chain, e.file]).trim();
      const pad = " ".repeat(e.indent);
      const block = [
        `<!-- embed: ${name} -->`,
        "",
        ...inner.split("\n"),
        "",
        `<!-- /embed: ${name} -->`,
      ]
        .map((l, i) => (i === 0 || l === "" ? l : pad + l))
        .join("\n");
      out = out.slice(0, e.start) + block + out.slice(e.end);
    }
    return out;
  };
  const page = source(file);
  return page ? fill(page.body, file, [file]) : "";
}

/** An embed of a bundle: the page it stands on and what it embeds. */
export type BundleEmbed = Embed & { from: string };

/** What the reader needs of a page. */
export type EmbedPageInput = {
  file: string;
  kind: "concept" | "index" | "log" | "other";
  title: string;
  body: string;
  /** The line of the file on which the body starts. */
  bodyLine: number;
};

/**
 * Reads the embeds of a bundle and reports what cannot be embedded: a target
 * that is no concept, a section that is not there, an embed in running text,
 * pages that embed each other in a circle, and a chain deeper than
 * `EMBED_DEPTH`.
 */
export function readEmbeds(
  pages: readonly EmbedPageInput[],
  files: BundleFiles,
): { embeds: BundleEmbed[]; findings: LocalFinding<EmbedCode>[] } {
  const findings: LocalFinding<EmbedCode>[] = [];
  const byFile = new Map(pages.map((p) => [p.file, p]));
  const isConcept = (file: string) => byFile.get(file)?.kind === "concept";
  const embeds: BundleEmbed[] = [];
  for (const page of pages) {
    const found = bodyEmbeds(page.body, page.file, files, isConcept, page.bodyLine);
    for (const p of found.problems) findings.push({ ...p, file: page.file });
    for (const e of found.embeds) {
      const target = byFile.get(e.file)!;
      if (e.fragment !== null && embedText(target.body, target.title, e.fragment) === null) {
        findings.push({
          code: "embed-section",
          file: page.file,
          line: e.line,
          text: `The embed ${e.raw} names a section that ${e.file} does not have; it stays a link.`,
        });
        continue;
      }
      embeds.push({ ...e, from: page.file });
    }
  }

  const next = new Map<string, string[]>();
  for (const e of embeds) next.set(e.from, [...(next.get(e.from) ?? []), e.file]);
  for (const cycle of cycles(next)) {
    const to = cycle[1] ?? cycle[0];
    findings.push({
      code: "embed-cycle",
      file: cycle[0],
      line: embeds.find((e) => e.from === cycle[0] && e.file === to)?.line ?? null,
      text: `The embeds lead back to themselves: ${[...cycle, cycle[0]].join(" → ")}; where the circle closes, the embed stays a link.`,
    });
  }
  /** The longest chain of embeds below a page, counted only as far as it matters. */
  const depthBelow = (file: string, chain: readonly string[]): number => {
    if (chain.length > EMBED_DEPTH + 1) return 0;
    let deepest = 0;
    for (const n of next.get(file) ?? []) {
      if (chain.includes(n)) continue;
      deepest = Math.max(deepest, 1 + depthBelow(n, [...chain, n]));
    }
    return deepest;
  };
  for (const e of embeds) {
    if (e.file === e.from) continue;
    if (1 + depthBelow(e.file, [e.from, e.file]) > EMBED_DEPTH) {
      findings.push({
        code: "embed-depth",
        file: e.from,
        line: e.line,
        text: `The embed ${e.raw} begins a chain of more than ${EMBED_DEPTH} embeds; the deeper ones stay links.`,
      });
    }
  }
  return { embeds, findings };
}
