import fs from "node:fs";
import { decodeSegments } from "@okfmono/okf/addresses";
import { isImage } from "@okfmono/okf/media";
import { resolve } from "@okfmono/okf/resolve";
import { pageHrefOf } from "@okfmono/okf-index/config";
import { mediaView } from "@okfmono/okf-index/view";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import { readerAddress } from "../lib/addresses";
import { type Element, type Markup, element, elements, toMarkup } from "../lib/ebook-markup";
import { type Book, type BookEntry, writeEpub } from "../lib/epub";
import { mediaFile } from "../lib/media-file";
import type { openMap } from "../lib/open-map";
import { INSIDE, type ReaderEntry, flatEntries } from "../lib/reader-entries";
import { turnTo } from "../lib/reading";
import { ConceptText } from "./concept-text";

type Given = {
  origin: string;
  locale: Locale;
  t: Texts;
  now: Date;
  /**
   * Keeps the images of other servers at their address, for the print view,
   * which a browser shows. A book as a file never holds them.
   */
  webImages?: boolean;
};

/** The book of a map before its images are read: where each lies, and its address in the viewer. */
export type MapBook = Omit<Book, "images"> & {
  images: { file: string; type: string; real: string; href: string }[];
};

/** The book of a map as an EPUB file, with its images. */
export function mapEbook(open: OpenMap, given: Given): Buffer {
  const book = mapBook(open, { ...given, webImages: false });
  return writeEpub({
    ...book,
    images: book.images.map(({ file, type, real }) => ({
      file,
      type,
      data: fs.readFileSync(/*turbopackIgnore: true*/ real),
    })),
  });
}

type OpenMap = NonNullable<Awaited<ReturnType<typeof openMap>>>;

/**
 * The book of a map or an index: what its reader shows with every concept open, for the
 * EPUB file and for the print view. A page with the title names the bundle, the day and the address
 * of the map, since a book does not follow later changes. Each entry of the
 * first level is a chapter in a file of its own. A link to a concept of the
 * map leads to its place in the book, any other to the viewer at `origin`.
 * The images are taken in; one that cannot be read leaves its description,
 * and so does one of another server without `webImages`.
 */
export function mapBook(open: OpenMap, { origin, locale, t, now, webImages }: Given): MapBook {
  const { loaded, bundle, map, page, reading, entries, anchors } = open;
  const { view } = reading;
  const address = origin + readerAddress(bundle.slug, map.route);

  const set = (entry: ReaderEntry, follows: boolean): Markup => {
    const own = entry.pageId ? view.byId.get(entry.pageId) : undefined;
    return element(
      "section",
      { class: own ? (follows ? "concept follows" : "concept") : "group" },
      element(`h${Math.min(6, entry.level)}`, { id: entry.id }, entry.title),
      ...(own
        ? toMarkup(
            <ConceptText
              reading={turnTo(reading, own)}
              entry={entry}
              anchors={anchors}
              embeds="resolved"
              t={t}
            />,
          )
        : []),
      // The first concept of a group stands right below the heading of the group.
      ...entry.children.map((c, i) => set(c, !own && i === 0)),
    );
  };
  const chapters = entries.map((e, i) => ({
    file: `chapter-${i + 1}.xhtml`,
    title: e.title,
    body: [set(e, true)],
  }));

  // Every ID gets a short name, which each reader finds, and is known by its file.
  const places = new Map<string, string>();
  for (const c of chapters) {
    let n = 0;
    for (const e of elements(c.body)) {
      const id = e.attributes.id;
      if (id === undefined) continue;
      delete e.attributes.id;
      if (places.has(id)) continue;
      n += 1;
      e.attributes.id = `p${n}`;
      places.set(id, `${c.file}#p${n}`);
    }
  }

  // An embed and a hazard link to pages by their address, also to those of the map.
  const inMap = new Map<string, string>();
  for (const [file, anchor] of anchors) {
    const p = view.byFile.get(file);
    if (p) inMap.set(pageHrefOf(bundle.slug, p.route), anchor);
  }
  const placeOf = (href: string): string | null => {
    if (!href.startsWith("#")) {
      const [, path, fragment] = /^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/.exec(href) ?? [];
      const anchor = inMap.get(path);
      if (anchor === undefined) return null;
      return (
        (fragment && places.get(anchor + INSIDE + decoded(fragment))) || places.get(anchor)!
      );
    }
    const id = decoded(href.slice(1));
    // A heading that is gone: the concept it was in.
    return places.get(id) ?? places.get(id.split(INSIDE)[0]) ?? null;
  };

  const images = new Map<string, MapBook["images"][number] | null>();
  const imageOf = (href: string) => {
    const path = href.split("?")[0];
    let found = images.get(path);
    if (found === undefined) {
      found = readImage(path, images.size + 1);
      images.set(path, found);
    }
    return found;
  };
  const readImage = (path: string, n: number): MapBook["images"][number] | null => {
    const [, slug, file] = /^\/media\/([^/]+)\/(.+)$/.exec(path) ?? [];
    if (!slug) return null;
    const name = decodeSegments(file.split("/"));
    const media = isImage(name) ? mediaFile(loaded, decodeURIComponent(slug), name) : null;
    if (!media) return null;
    try {
      const ending = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
      fs.accessSync(/*turbopackIgnore: true*/ media.real, fs.constants.R_OK);
      return {
        file: `images/${n}.${ending}`,
        type: media.entry.type,
        real: media.real,
        href: path,
      };
    } catch {
      return null;
    }
  };

  const settle = (e: Element) => {
    if (e.tag === "a") {
      const { href } = e.attributes;
      const to = href === undefined ? null : (placeOf(href) ?? outside(href, origin));
      if (to) e.attributes.href = to;
      else {
        delete e.attributes.href;
        e.tag = "span";
      }
    }
    if (e.tag === "img" && webImages && /^https?:/i.test(e.attributes.src ?? "")) return;
    if (e.tag === "img") {
      const image = imageOf(e.attributes.src ?? "");
      if (image) {
        e.attributes.src = image.file;
        e.attributes.alt ??= "";
        // A book takes whole pixels only.
        for (const side of ["width", "height"]) {
          const size = Math.round(Number(e.attributes[side]));
          if (size > 0) e.attributes[side] = String(size);
          else delete e.attributes[side];
        }
      } else {
        e.tag = "span";
        e.children = e.attributes.alt ? [e.attributes.alt] : [];
        e.attributes = {};
      }
    }
  };
  for (const c of chapters) for (const e of elements(c.body)) settle(e);

  const contents = (of: readonly ReaderEntry[]): BookEntry[] =>
    of.map((e) => ({
      title: e.title,
      href: places.get(e.id)!,
      children: contents(e.children),
    }));

  // The first image of the map itself, else the cover of its bundle.
  const written = /!\[[^\]]*\]\(\s*<?([^)\s>]+)/.exec(reading.sourceOf(page)?.body ?? "")?.[1];
  const aim = written ? resolve(page.file, written, view.files) : null;
  const picture = (aim?.kind === "asset" && aim.file) || bundle.cover;
  const cover = picture ? mediaView(view, picture) : null;
  const coverImage = cover ? imageOf(cover.href) : null;

  const words = flatEntries(entries)
    .map((e) => (e.pageId ? view.byId.get(e.pageId) : undefined))
    .flatMap((p) => (p ? [reading.sourceOf(p)?.body ?? ""] : []))
    .join("\n");
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(now);
  // The root index has the title of its bundle, which need not stand twice.
  const named = map.title !== bundle.title;
  return {
    address,
    title: map.title,
    description: page.description,
    language: page.scp?.lang ?? bundle.scpLang ?? languageOf(words) ?? locale,
    collection: bundle.title,
    modified: now,
    contents: { title: t.ebook.contents, language: locale },
    titlePage: {
      language: locale,
      body: [
        ...(named ? [element("p", { class: "kicker" }, bundle.title)] : []),
        element("h1", {}, map.title),
        ...(page.description ? [element("p", { class: "lead" }, page.description)] : []),
        element(
          "p",
          { class: "about" },
          format(t.ebook.state, { date: day }),
          " ",
          element("a", { href: address }, t.ebook.current),
        ),
      ],
    },
    chapters,
    entries: contents(entries),
    images: [...images.values()].filter((m) => m !== null),
    cover: coverImage?.file ?? null,
  };
}

function decoded(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** A link out of the book as a whole address, or null when it is none. */
function outside(href: string, origin: string): string | null {
  if (href.startsWith("#")) return null;
  try {
    return new URL(href, origin).href;
  } catch {
    return null;
  }
}

/** Frequent words that only one of the languages has. */
const FREQUENT = {
  en: /\b(?:the|and|of|with|is|that|for)\b/gi,
  de: /\b(?:der|die|und|das|ist|mit|nicht|ein|eine)\b/gi,
};

/**
 * The language of a text whose bundle names none, or null: English or German
 * by their most frequent words. It decides how a book is hyphenated and read aloud.
 */
export function languageOf(text: string): "en" | "de" | null {
  const en = text.match(FREQUENT.en)?.length ?? 0;
  const de = text.match(FREQUENT.de)?.length ?? 0;
  if (en > 2 * de) return "en";
  return de > 2 * en ? "de" : null;
}
