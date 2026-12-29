import { Fragment, type ReactNode, isValidElement } from "react";
import Link from "next/link";

/**
 * The markup of a book: the elements of the server components that show a
 * concept, taken apart into plain nodes and written as XHTML. An e-book needs
 * well-formed XML, addresses and IDs of its own and nothing of the browser,
 * and a route cannot use the renderer of React, so this small one stands in
 * for it. It knows functions, fragments, `Link` and elements of HTML, which is
 * all that `ConceptText` consists of; anything else is an error, not a gap in
 * the book.
 */

export type Element = {
  tag: string;
  attributes: Record<string, string>;
  children: Markup[];
};
export type Markup = Element | string;

/** The attributes a book keeps, by their name in React; the rest serves the browser only. */
const KEPT: Readonly<Record<string, string>> = {
  id: "id",
  className: "class",
  href: "href",
  src: "src",
  alt: "alt",
  title: "title",
  width: "width",
  height: "height",
  start: "start",
  lang: "lang",
  colSpan: "colspan",
  rowSpan: "rowspan",
};

const BOOK_CLASS = /^(?:okf-(?:image|alert|hazard)[\w-]*|footnotes)$/;

type Props = Record<string, unknown> & { children?: ReactNode };

export function element(
  tag: string,
  attributes: Record<string, string | null | undefined> = {},
  ...children: Markup[]
): Element {
  const given = Object.entries(attributes).filter((a): a is [string, string] => a[1] != null);
  return { tag, attributes: Object.fromEntries(given), children };
}

/** Takes a tree of React apart into nodes. */
export function toMarkup(node: ReactNode): Markup[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") {
    return [String(node)];
  }
  if (Array.isArray(node)) return node.flatMap(toMarkup);
  if (!isValidElement<Props>(node)) throw new Error("A book cannot hold this node.");
  const { type, props } = node;
  if (type === Fragment) return toMarkup(props.children);
  // Before the functions: on the server `Link` is only a reference to its module.
  if ((type as unknown) === Link) return [host("a", props)];
  if (typeof type === "string") {
    // A box of a list of tasks: a book has no form.
    if (type === "input") return [props.checked ? "☑" : "☐"];
    // What only a screen reader gets in the browser; the heading of the footnotes stays.
    if (type === "span" && props.className === "sr-only") return [];
    return [host(type, props)];
  }
  if (typeof type === "function") {
    return toMarkup((type as (props: Props) => ReactNode)(props));
  }
  throw new Error("A book cannot hold this component.");
}

function host(tag: string, props: Props): Element {
  const attributes: Record<string, string> = {};
  for (const [name, value] of Object.entries(props)) {
    if (KEPT[name] && (typeof value === "string" || typeof value === "number")) {
      attributes[KEPT[name]] = String(value);
    }
  }
  // Only the classes of the shared components mean something in the style of a book.
  const classes = (attributes.class ?? "").split(/\s+/).filter((c) => BOOK_CLASS.test(c));
  if (classes.length > 0) attributes.class = classes.join(" ");
  else delete attributes.class;
  const align = (props.style as { textAlign?: unknown } | undefined)?.textAlign;
  if (typeof align === "string") attributes.style = `text-align: ${align}`;
  return { tag, attributes, children: toMarkup(props.children) };
}

/** Every element below a list of nodes, from the top to the bottom. */
export function* elements(nodes: readonly Markup[]): Generator<Element> {
  for (const n of nodes) {
    if (typeof n === "string") continue;
    yield n;
    yield* elements(n.children);
  }
}

/** The elements of HTML without content, which XML closes in themselves; the `meta` of a package may hold a text. */
const EMPTY = new Set(["img", "br", "hr", "col", "wbr", "meta", "link"]);

/** A text for XML, without the characters XML does not allow at all. */
export function escapeXml(text: string): string {
  return text
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Writes nodes as XHTML. */
export function writeMarkup(nodes: readonly Markup[]): string {
  return nodes
    .map((n) => {
      if (typeof n === "string") return escapeXml(n);
      const attributes = Object.entries(n.attributes)
        .map(([name, value]) => ` ${name}="${escapeXml(value)}"`)
        .join("");
      return EMPTY.has(n.tag) && n.children.length === 0
        ? `<${n.tag}${attributes}/>`
        : `<${n.tag}${attributes}>${writeMarkup(n.children)}</${n.tag}>`;
    })
    .join("");
}
