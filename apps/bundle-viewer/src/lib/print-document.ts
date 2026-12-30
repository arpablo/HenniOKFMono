import type { MapBook } from "../components/map-ebook";
import type { Texts } from "../i18n/en";
import { type Markup, element, elements, writeMarkup } from "./ebook-markup";
import type { BookEntry } from "./epub";
import {
  PAPER_IDS,
  PRINT_FONTS,
  type PrintLayout,
  SANS,
  paperName,
  printStyles,
} from "./print-layout";

/** The library that lays out the pages. Only this file and `public/print/print.js` know it. */
export const PAGED = "/print/paged-1.0.0-alpha.4.js";

/** What the page may load: the fonts, scripts and media of this viewer, nothing else. */
export const PRINT_CSP =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

/**
 * The print view of a map as a whole HTML document. The book stands in a
 * `template`, and `print.js` lets Paged.js lay it out in pages below the bar.
 * It is a document of its own, without the frame and the styles of the
 * viewer, since every rule of the page would also count on the paper.
 */
export function printDocument(
  book: MapBook,
  { layout, back, locale, t }: { layout: PrintLayout; back: string; locale: string; t: Texts },
): string {
  // The chapters are files of a book; here all is one page, so the file becomes part of the ID.
  const place = (href: string) => href.replace(/^([\w-]+)\.xhtml#(.+)$/, "#$1-$2");
  const images = new Map(book.images.map((m) => [m.file, m.href]));
  const settle = (prefix: string, body: Markup[]): Markup[] => {
    for (const { attributes: a } of elements(body)) {
      if (a.id !== undefined) a.id = `${prefix}-${a.id}`;
      if (a.href !== undefined) a.href = place(a.href);
      if (a.src !== undefined) a.src = images.get(a.src) ?? a.src;
    }
    return body;
  };

  const cover = book.cover ? images.get(book.cover) : undefined;
  const title = settle("title", book.titlePage.body);
  // On paper only a written address leads to the map.
  for (const e of elements(title)) {
    if (e.attributes.href === book.address) e.children = [book.address];
  }
  const list = (entries: readonly BookEntry[]): Markup =>
    element(
      "ol",
      {},
      ...entries.map((e) =>
        element(
          "li",
          {},
          element(
            "a",
            { href: place(e.href) },
            element("span", {}, e.title),
            element("span", { class: "dots" }),
          ),
          ...(e.children.length > 0 ? [list(e.children)] : []),
        ),
      ),
    );
  const pages = element(
    "div",
    { class: "book", lang: book.language },
    element(
      "div",
      { class: cover ? "front title" : "front title plain", lang: book.titlePage.language },
      ...(cover
        ? [element("p", { class: "cover" }, element("img", { src: cover, alt: "" }))]
        : []),
      ...title,
    ),
    ...(book.entries.length > 0
      ? [
          element(
            "div",
            { class: "front contents", lang: book.contents.language },
            element("nav", {}, element("h1", {}, book.contents.title), list(book.entries)),
          ),
        ]
      : []),
    ...book.chapters.map((c) =>
      element("div", { class: "chapter" }, ...settle(c.file.replace(/\.xhtml$/, ""), c.body)),
    ),
  );

  const p = t.print;
  const bar = element(
    "header",
    { class: "bar" },
    element("a", { href: back, class: "back" }, `← ${p.back}`),
    element(
      "form",
      { method: "get" },
      element(
        "label",
        {},
        `${p.paper} `,
        element(
          "select",
          { name: "paper" },
          ...PAPER_IDS.map((id) =>
            element(
              "option",
              { value: id, selected: id === layout.paper ? "" : null },
              paperName(id),
            ),
          ),
        ),
      ),
      element(
        "label",
        { title: p.facingHint },
        element("input", {
          type: "checkbox",
          name: "facing",
          value: "1",
          checked: layout.facing ? "" : null,
        }),
        ` ${p.facing}`,
      ),
      element("noscript", {}, element("button", { type: "submit" }, p.apply)),
    ),
    element(
      "span",
      { id: "state", role: "status", "data-pages": p.pages, "data-failed": p.failed },
      p.working,
    ),
    element("button", { id: "save", type: "button", disabled: "" }, p.save),
  );
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
${html([element("title", {}, book.title)])}
<link rel="icon" href="/favicon.ico">
<style>${PRINT_FONTS}
${SCREEN}</style>
</head>
<body>
${html([bar])}
<noscript><p class="note">${html([p.noScript])}</p></noscript>
<main id="pages"${layout.facing ? ' class="facing"' : ""}></main>
<template id="book">${html([pages])}</template>
<script type="text/css" id="book-styles">${printStyles(layout)}</script>
<script src="/print/print.js" defer></script>
<script src="${PAGED}" defer></script>
</body>
</html>
`;
}

/** HTML knows `input` as an element without content, which the markup of a book never holds. */
const html = (nodes: readonly Markup[]) =>
  writeMarkup(nodes).replace(/<input([^>]*)><\/input>/g, "<input$1>");

/**
 * The bar and the ground below the pages, of which nothing is printed, and
 * what WebKit, the engine of Safari, needs besides Paged.js:
 * - Paged.js lets a page off the screen skip its content. WebKit skips it on
 *   paper too, so every page would be white.
 * - A page a fraction higher than the paper would add a white one behind it.
 * - The page number of the footer comes from `print.js`, because the counter
 *   of the page does not reach the footer.
 * - A number in the contents would stand there twice, since the generated
 *   one stays beside the one that Paged.js writes.
 */
const SCREEN = `
@media screen{
body{margin:0;background:#8d8a85}
.bar{position:sticky;top:0;z-index:1;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1.25rem;padding:.6rem 1rem;background:#fff;border-bottom:1px solid #cfcbc4;color:#1f1d1a;font:500 .9rem/1.4 ${SANS}}
.bar form{display:flex;flex-wrap:wrap;gap:.5rem 1.25rem;margin:0}
.bar .back{color:inherit}
.bar label{display:inline-flex;align-items:center;gap:.4rem}
.bar select,.bar button{font:inherit;padding:.35rem .6rem;border:1px solid #77726a;border-radius:.35rem;background:#fff;color:inherit}
.bar input{width:1.1rem;height:1.1rem;margin:0}
.bar #state{margin-left:auto;color:#5a564f;font-weight:400}
.bar #save{background:#1f1d1a;border-color:#1f1d1a;color:#fff;padding:.45rem .9rem}
.bar #save:disabled{opacity:.5}
.bar :focus-visible{outline:2px solid #1d5fbf;outline-offset:2px}
.note{margin:2rem;color:#fff;font:1rem/1.5 ${SANS}}
#pages{overflow-x:auto;padding:1.5rem 1rem}
#pages paged-document{display:grid;grid-template-columns:max-content;justify-content:safe center;gap:1.5rem 0}
#pages paged-page{box-shadow:0 1px 6px rgb(0 0 0/.35);background:#fff}
@media(min-width:75rem){
#pages.facing paged-document{grid-template-columns:max-content max-content}
#pages.facing paged-page:first-child{grid-column:2}
}
}
@media print{
.bar,.note{display:none}
body{margin:0}
#pages paged-page{content-visibility:visible;height:calc(var(--paged-height) - 1px)}
}
#pages paged-page::part(bottom)::before{content:var(--okf-page)!important}
#pages .contents a[data-frag-resolved-after]::after{content:none!important}
`;
