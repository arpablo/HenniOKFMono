import { headingId, sections } from "@okfmono/okf/markdown";

/**
 * The sections of a page as the tools name them: `read_page` lists them and
 * gives one, `comment_on_page` writes at one. Both take a section by the
 * same names.
 */

/** A section of a body, with the words of its heading and its own text. */
export type PageSection = {
  /** The ID of the heading on the page. */
  id: string;
  /** The words of the heading as written, without its marks. */
  title: string;
  /** The words of the heading as the page shows them. */
  shown: string;
  depth: number;
  start: number;
  end: number;
  text: string;
};

/** The words of the heading a section starts with, without its marks. */
function headingText(section: string): string {
  const first = section.split("\n", 1)[0] ?? "";
  return first
    .replace(/^\s{0,3}#{1,6}\s*/, "")
    .replace(/\s+#+\s*$/, "")
    .trim();
}

/** The sections of a body in the order of the text; the heading that became the title is none. */
export function pageSections(body: string, title: string): PageSection[] {
  return sections(body, title).map((s) => ({
    id: s.id,
    title: headingText(body.slice(s.start, s.end)),
    shown: s.heading,
    depth: s.depth,
    start: s.start,
    end: s.end,
    text: body.slice(s.start, s.end).trimEnd() + "\n",
  }));
}

/** The section named by the ID or the words of its heading, the first of equal ones; null if none. */
export function sectionNamed(
  parts: readonly PageSection[],
  wanted: string,
): PageSection | null {
  const words = wanted.trim().toLowerCase();
  return (
    parts.find((s) => s.id === wanted) ??
    parts.find((s) => s.title.toLowerCase() === words) ??
    parts.find((s) => s.id === headingId(wanted)) ??
    null
  );
}

/** Says that a page has no such section, and which it has. */
export function noSection(
  wanted: string,
  route: string,
  parts: readonly PageSection[],
): string {
  return `There is no section "${wanted}" in "${route}". Its sections: ${
    parts.map((s) => s.id).join(", ") || "none"
  }.`;
}
