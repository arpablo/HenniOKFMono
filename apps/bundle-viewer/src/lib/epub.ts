import { createHash } from "node:crypto";
import { zipFiles } from "@okfmono/okf/zip-writer";
import { type Markup, element, writeMarkup } from "./ebook-markup";

/**
 * A book as an EPUB 3 file: the package document, the contents, one XHTML
 * file per chapter, a style sheet and the images. The contents stand in it
 * twice, as `nav.xhtml` and, for older readers, as `toc.ncx`. It knows nothing
 * of bundles; `ebook.tsx` makes the book of a map.
 */

/** An entry of the contents: where it leads, and what stands below it. */
export type BookEntry = { title: string; href: string; children: BookEntry[] };

export type Book = {
  /** The address the book was made from. It names the book: a later copy replaces an earlier one. */
  address: string;
  title: string;
  description: string | null;
  /** The language of its text, as BCP 47. */
  language: string;
  /** What the book is a part of. */
  collection: string;
  modified: Date;
  /** The words of the page with the contents, in their language. */
  contents: { title: string; language: string };
  /** The page behind the cover. */
  titlePage: { body: Markup[]; language: string };
  chapters: { file: string; title: string; body: Markup[] }[];
  entries: BookEntry[];
  images: { file: string; type: string; data: Buffer }[];
  /** The file of the image on the cover, one of `images`. */
  cover: string | null;
};

const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function writeEpub(book: Book): Buffer {
  const id = `urn:uuid:${uuidOf(book.address)}`;
  const page = (title: string, language: string, body: Markup[], type?: string) =>
    `${XML}<!DOCTYPE html>\n` +
    writeMarkup([
      element(
        "html",
        {
          xmlns: "http://www.w3.org/1999/xhtml",
          "xmlns:epub": "http://www.idpf.org/2007/ops",
          lang: language,
          "xml:lang": language,
        },
        element(
          "head",
          {},
          element("title", {}, title),
          element("link", { rel: "stylesheet", type: "text/css", href: "book.css" }),
        ),
        element("body", { "epub:type": type }, ...body),
      ),
    ]) +
    "\n";

  const pages: { id: string; file: string; text: string; properties?: string }[] = [];
  if (book.cover) {
    pages.push({
      id: "cover",
      file: "cover.xhtml",
      text: page(
        book.title,
        book.language,
        [
          element(
            "div",
            { class: "cover" },
            element("img", { src: book.cover, alt: book.title }),
          ),
        ],
        "cover",
      ),
    });
  }
  pages.push({
    id: "title-page",
    file: "title.xhtml",
    text: page(book.title, book.titlePage.language, book.titlePage.body, "titlepage"),
  });
  const list = (entries: readonly BookEntry[]): Markup =>
    element(
      "ol",
      {},
      ...entries.map((e) =>
        element(
          "li",
          {},
          element("a", { href: e.href }, e.title),
          ...(e.children.length > 0 ? [list(e.children)] : []),
        ),
      ),
    );
  // The contents must not be empty, and a map may be.
  const entries =
    book.entries.length > 0
      ? book.entries
      : [{ title: book.title, href: "title.xhtml", children: [] }];
  pages.push({
    id: "nav",
    file: "nav.xhtml",
    properties: "nav",
    text: page(book.contents.title, book.contents.language, [
      element(
        "nav",
        { "epub:type": "toc", id: "toc" },
        element("h1", {}, book.contents.title),
        list(entries),
      ),
    ]),
  });
  book.chapters.forEach((c, i) =>
    pages.push({
      id: `chapter-${i + 1}`,
      file: c.file,
      text: page(c.title, book.language, c.body),
    }),
  );

  const text = (tag: string, value: string, attributes = {}) => element(tag, attributes, value);
  const opf = element(
    "package",
    {
      xmlns: "http://www.idpf.org/2007/opf",
      version: "3.0",
      "unique-identifier": "id",
      "xml:lang": book.language,
    },
    element(
      "metadata",
      { "xmlns:dc": "http://purl.org/dc/elements/1.1/" },
      text("dc:identifier", id, { id: "id" }),
      text("dc:title", book.title),
      text("dc:language", book.language),
      ...(book.description ? [text("dc:description", book.description)] : []),
      text("dc:source", book.address),
      text("meta", book.modified.toISOString().replace(/\.\d+Z$/, "Z"), {
        property: "dcterms:modified",
      }),
      text("meta", book.collection, { property: "belongs-to-collection", id: "collection" }),
      // For readers of EPUB 2, among them the services that convert a book.
      ...(book.cover ? [element("meta", { name: "cover", content: "cover-image" })] : []),
    ),
    element(
      "manifest",
      {},
      ...pages.map((p) =>
        element("item", {
          id: p.id,
          href: p.file,
          "media-type": "application/xhtml+xml",
          properties: p.properties,
        }),
      ),
      element("item", { id: "ncx", href: "toc.ncx", "media-type": "application/x-dtbncx+xml" }),
      element("item", { id: "css", href: "book.css", "media-type": "text/css" }),
      ...book.images.map((m, i) =>
        element("item", {
          id: m.file === book.cover ? "cover-image" : `image-${i + 1}`,
          href: m.file,
          "media-type": m.type,
          properties: m.file === book.cover ? "cover-image" : undefined,
        }),
      ),
    ),
    element("spine", { toc: "ncx" }, ...pages.map((p) => element("itemref", { idref: p.id }))),
  );

  let order = 0;
  const points = (of: readonly BookEntry[]): Markup[] =>
    of.map((e) => {
      order += 1;
      return element(
        "navPoint",
        { id: `point-${order}`, playOrder: String(order) },
        element("navLabel", {}, element("text", {}, e.title)),
        element("content", { src: e.href }),
        ...points(e.children),
      );
    });
  const ncx = element(
    "ncx",
    { xmlns: "http://www.daisy.org/z3986/2005/ncx/", version: "2005-1" },
    element("head", {}, element("meta", { name: "dtb:uid", content: id })),
    element("docTitle", {}, element("text", {}, book.title)),
    element("navMap", {}, ...points(entries)),
  );

  return zipFiles(
    {
      mimetype: "application/epub+zip",
      "META-INF/container.xml":
        `${XML}<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">` +
        '<rootfiles><rootfile full-path="book/package.opf" media-type="application/oebps-package+xml"/></rootfiles>' +
        "</container>\n",
      "book/package.opf": `${XML}${writeMarkup([opf])}\n`,
      "book/toc.ncx": `${XML}${writeMarkup([ncx])}\n`,
      "book/book.css": CSS,
      ...Object.fromEntries(pages.map((p) => [`book/${p.file}`, p.text])),
      ...Object.fromEntries(book.images.map((m) => [`book/${m.file}`, m.data])),
    },
    // A reader knows the type of the file by its first entry.
    { first: "mimetype" },
  );
}

/** A UUID made from an address, always the same one for the same address. */
function uuidOf(address: string): string {
  const b = createHash("sha256").update(address).digest().subarray(0, 16);
  b[6] = (b[6] & 0x0f) | 0x80;
  b[8] = (b[8] & 0x3f) | 0x80;
  return b.toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

/** The beginning of the file name of a book: letters and digits of any script, joined by hyphens. */
export function bookName(title: string): string {
  return (
    title
      .normalize("NFC")
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "map"
  );
}

/** What an answer calls the file: a plain name for old clients, the real one beside it. */
export function bookDisposition(title: string): string {
  const name = `${bookName(title)}.epub`;
  const plain = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\x20-\x7e]/g, "_");
  return `attachment; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

/** The rest of the look is the reader's: its font, its size and its colours. */
const CSS = `body { margin: 0 5%; line-height: 1.5; }
h1, h2, h3, h4, h5, h6 { line-height: 1.25; break-after: avoid; page-break-after: avoid; hyphens: none; -webkit-hyphens: none; }
img { max-width: 100%; height: auto; }
img.okf-image { display: block; margin: 1em auto; break-inside: avoid; page-break-inside: avoid; }
img.okf-image--icon { display: inline; margin: 0; height: 1.4em; width: auto; vertical-align: middle; }
.cover { text-align: center; }
.cover img { max-height: 95vh; }
.concept { break-before: page; page-break-before: always; }
.concept.follows { break-before: auto; page-break-before: auto; }
.kicker { margin-top: 20%; font-size: 0.85em; letter-spacing: 0.08em; text-transform: uppercase; }
.lead { font-size: 1.15em; }
.about { margin-top: 3em; font-size: 0.85em; }
nav ol { list-style: none; margin: 0; padding: 0; }
nav ol ol { padding-left: 1.2em; }
nav li { margin: 0.4em 0; }
table { border-collapse: collapse; width: 100%; margin: 1em 0; font-size: 0.9em; }
th, td { border-bottom: 1px solid #999999; padding: 0.35em 0.5em; text-align: left; vertical-align: top; }
pre { white-space: pre-wrap; word-wrap: break-word; overflow-wrap: anywhere; font-size: 0.8em; line-height: 1.4; border-left: 2px solid #999999; padding-left: 0.8em; }
code { font-family: monospace; }
blockquote { margin: 1em 0 1em 1em; font-style: italic; }
.okf-alert { margin: 1em 0; padding: 0.1em 1em; border-left: 3px solid #475569; }
.okf-alert__title { font-weight: bold; }
.okf-alert--tip { border-color: #2f6b3a; }
.okf-alert--warning { border-color: #d05d29; }
.okf-alert--caution { border-color: #9b2423; }
.okf-hazard { margin: 1.2em 0; padding: 0 1em 0.5em; border: 2px solid #475569; break-inside: avoid; page-break-inside: avoid; }
.okf-hazard__head { margin: 0 -1em; padding: 0.3em 1em; font-weight: bold; color: #ffffff; background-color: #475569; }
.okf-hazard__sign { height: 1.3em; width: auto; vertical-align: middle; margin-right: 0.4em; }
.okf-hazard__symbol { display: block; height: 4em; width: auto; margin: 0.6em 0; }
.okf-hazard__title { font-weight: bold; }
.okf-hazard--danger { border-color: #9b2423; }
.okf-hazard--danger .okf-hazard__head { background-color: #9b2423; }
.okf-hazard--warning { border-color: #d05d29; }
.okf-hazard--warning .okf-hazard__head { background-color: #d05d29; color: #000000; }
.okf-hazard--caution { border-color: #f9a900; }
.okf-hazard--caution .okf-hazard__head { background-color: #f9a900; color: #000000; }
.okf-hazard--notice { border-color: #215e8f; }
.okf-hazard--notice .okf-hazard__head { background-color: #215e8f; }
.okf-hazard--environment { border-color: #2f6b3a; }
.okf-hazard--environment .okf-hazard__head { background-color: #2f6b3a; }
.footnotes { margin-top: 2em; font-size: 0.85em; }
`;
