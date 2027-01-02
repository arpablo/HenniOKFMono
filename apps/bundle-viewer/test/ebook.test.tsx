import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { languageOf, mapBook, mapEbook } from "../src/components/map-ebook";
import { en } from "../src/i18n/en";
import { escapeXml, toMarkup, writeMarkup } from "../src/lib/ebook-markup";
import { bookDisposition, bookName } from "../src/lib/epub";
import { openMap } from "../src/lib/open-map";
import { printDocument, printPolicy } from "../src/lib/print-document";
import { DEFAULT_PRINT_LAYOUT, readPrintLayout } from "../src/lib/print-layout";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * A map as an e-book: the files of the archive, the place each link leads to,
 * the images and what an XML file does not allow.
 */

vi.mock("../src/lib/load", async () => {
  const { getBundle } = await import("@okfmono/okf-index/read");
  return {
    loadLibrary: async () => ({ state: "ready" }),
    bundleOf: (_: unknown, slug: string) => getBundle(slug),
  };
});

const concept = (title: string, body: string, more = "", type = "Note") =>
  `---\ntype: ${type}\ntitle: ${title}\n${more}---\n\n${body}\n`;

const FILES: Record<string, string> = {
  "index.md":
    '---\nokf_version: "0.3"\ntitle: Garden & more\nx-okf-scp:\n  profile: "0.2"\n  lang: en\n---\n\n* [Mow](mow.md)\n',
  "tour.md": concept(
    "The tour",
    "![Plan](plan.svg)\n\n## Spring\n\n* [Mow](mow.md)\n  * [Water](water.md)\n\n## Care\n\n* [Blades](blades.md)",
    "description: From <spring> on.\n",
    "OKF-Map",
  ),
  "none.md": concept("Nothing", "No list.", "", "OKF-Map"),
  "mow.md": concept(
    "Mow",
    "![The lawn](lawn.svg)\n\nA & B < C.\n\n![Lost](lost.svg) ![Afar](https://images.example/a.png)\n\n" +
      "[Water](water.md), [its end](water.md#end), [no such place](water.md#gone), [Alone](alone.md), " +
      "[outside](https://example.org/a?b=1&c=2).\n\n- [x] done\n\n| A |\n| :-: |\n| 1 |",
    "x-okf-scp:\n  relations:\n    has-hazard: [urn:example:blades]\n",
  ),
  "water.md": concept("Water", "Water it.\n\n## End\n\nDone.[^n]\n\n[^n]: Note."),
  "blades.md": concept(
    "Blades",
    "Keep away.",
    "x-okf-hazard:\n  level: danger\nx-okf-scp:\n  id: urn:example:blades\n",
    "OKF-Hazard",
  ),
  "alone.md": concept("Alone", "Not in the map."),
};
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="10.4" height="20"/>';

/** The files of an archive without compression, in their order. */
function unzip(data: Buffer): Map<string, string> {
  const files = new Map<string, string>();
  for (let at = 0; data.readUInt32LE(at) === 0x04034b50;) {
    const size = data.readUInt32LE(at + 18);
    const start = at + 30 + data.readUInt16LE(at + 26);
    files.set(
      data.toString("utf8", at + 30, start),
      data.toString("utf8", start, start + size),
    );
    at = start + size;
  }
  return files;
}

describe("a map as an e-book", () => {
  let restore: () => void;
  let book: Map<string, string>;

  const given = {
    origin: "https://viewer.example",
    locale: "en" as const,
    t: en,
    now: new Date("2026-12-29T10:00:00Z"),
  };
  const make = async (map: string) => unzip(mapEbook((await openMap("garden", map))!, given));
  const print = async (map: string, query = "", settings: string | null = null) =>
    printDocument(mapBook((await openMap("garden", map))!, given), {
      layout: readPrintLayout(new URLSearchParams(query)),
      usual: DEFAULT_PRINT_LAYOUT,
      settings,
      back: "/bundles/garden/reader/tour",
      locale: "en",
      t: en,
    });

  beforeAll(async () => {
    vi.stubEnv("OKF_DATA", tempDir("ebook-data"));
    const dir = tempDir("ebook");
    const root = makeBundle({ ...FILES, "lawn.svg": SVG, "plan.svg": SVG }, "garden");
    restore = setIndex(dir, { garden: root });
    buildIndex(
      [
        {
          name: "garden",
          directory: "local/garden",
          root,
          source: "",
          location: "garden",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
    book = await make("tour");
  });
  afterAll(() => {
    restore();
    vi.unstubAllEnvs();
    cleanUp();
  });

  it("begins with its type and names every file it holds", () => {
    expect([...book.keys()][0]).toBe("mimetype");
    expect(book.get("mimetype")).toBe("application/epub+zip");
    const opf = book.get("book/package.opf")!;
    const named = [...opf.matchAll(/<item [^>]*href="([^"]+)"/g)].map((m) => `book/${m[1]}`);
    expect([...named, "book/package.opf", "mimetype", "META-INF/container.xml"].sort()).toEqual(
      [...book.keys()].sort(),
    );
    expect(opf).toContain("<dc:language>en</dc:language>");
    expect(opf).toContain('<meta property="dcterms:modified">2026-12-29T10:00:00Z</meta>');
    expect(opf).toContain(">Garden &amp; more</meta>");
  });

  it("tells on its first page what it is, of which day, and where the map is", () => {
    const title = book.get("book/title.xhtml")!;
    expect(title).toContain("From &lt;spring&gt; on.");
    expect(title).toContain("As of December 29, 2026.");
    expect(title).toContain('href="https://viewer.example/bundles/garden/reader/tour"');
    // The first image of the map is its cover.
    expect(book.get("book/cover.xhtml")).toMatch(/<img src="images\/\d\.svg"/);
  });

  it("leads every entry of the contents and every link of the map to an ID that is there", () => {
    for (const [name, text] of book) {
      for (const [, file, id] of text.matchAll(/(?:href|src)="([\w-]+\.xhtml)#([^"]+)"/g)) {
        expect(book.get(`book/${file}`), `${name}: ${file}#${id}`).toContain(`id="${id}"`);
      }
    }
    const nav = book.get("book/nav.xhtml")!;
    expect([...nav.matchAll(/<a [^>]*>([^<]*)</g)].map((m) => m[1])).toEqual([
      "Spring",
      "Mow",
      "Water",
      "Care",
      "Blades",
    ]);
    const chapter = book.get("book/chapter-1.xhtml")!;
    const target = (link: string) => new RegExp(`href="([^"]*)">${link}<`).exec(chapter)![1];
    expect(target("Water")).toMatch(/^chapter-1\.xhtml#/);
    expect(target("its end")).not.toBe(target("Water"));
    expect(target("no such place")).toBe(target("Water"));
    // Also the title of a hazard, which is a page of this map.
    expect(target("Blades")).toMatch(/^chapter-2\.xhtml#/);
    expect(target("Alone")).toBe("https://viewer.example/read/garden/alone");
    expect(target("outside")).toBe("https://example.org/a?b=1&amp;c=2");
  });

  it("holds the text with its hazards and images, and nothing of the browser", () => {
    const chapter = book.get("book/chapter-1.xhtml")!;
    expect(chapter).toContain("A &amp; B &lt; C.");
    expect(chapter).toContain("DANGER");
    expect(chapter).toContain("☑");
    expect(chapter).toContain('style="text-align: center"');
    expect(chapter).toMatch(/<img src="images\/\d\.svg" alt="The lawn" width="10" height="20"/);
    expect(chapter).toContain("Lost");
    expect(chapter).not.toMatch(/<input|tabindex|data-|loading=|\/media\//);
  });

  it("is a book also for a map without entries", async () => {
    const empty = await make("none");
    expect(empty.get("book/nav.xhtml")).toContain('href="title.xhtml"');
    expect(empty.has("book/chapter-1.xhtml")).toBe(false);
  });

  it("is one page for the print view, with its links and images in the viewer", async () => {
    const page = await print("tour");
    const ids = [...page.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const inside = [...page.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    expect(inside.length).toBeGreaterThan(5);
    for (const id of inside) expect(ids).toContain(id);
    expect(page).not.toMatch(/\.xhtml|src="images/);
    expect(page).toMatch(/<img src="\/media\/garden\/lawn\.svg" alt="The lawn"/);
    // On paper the address of the map is written out.
    expect(page).toContain(">https://viewer.example/bundles/garden/reader/tour</a>");
    expect(page).toContain("DANGER");
    const empty = await print("none");
    expect(empty).not.toContain('class="front contents"');
  });

  it("shows an image of another server only on paper, and only while that is on", async () => {
    const dir = process.env.OKF_DATA!;
    const AFAR = 'src="https://images.example/a.png"';
    expect(await print("tour")).not.toContain("images.example");
    expect(printPolicy(false)).not.toContain("https:");
    fs.writeFileSync(path.join(dir, "extensions.json"), '{"off":[],"on":["web-images"]}');
    try {
      vi.stubEnv("OKF_BUNDLE", dir);
      const open = (await openMap("garden", "tour"))!;
      const paper = mapBook(open, { ...given, webImages: true });
      expect(JSON.stringify(paper.chapters)).toContain("https://images.example/a.png");
      expect(printPolicy(true)).toContain("img-src 'self' data: https: http:;");
      // The file of a book holds its images itself, so here the description stays.
      const chapter = (await make("tour")).get("book/chapter-1.xhtml")!;
      expect(chapter).not.toContain(AFAR);
      expect(chapter).toContain("Afar");
    } finally {
      fs.rmSync(path.join(dir, "extensions.json"));
    }
  });

  it("is laid out for the paper and the pages the address asks for", async () => {
    const plain = await print("tour");
    expect(plain).toContain("size:210mm 297mm");
    expect(plain).not.toContain("@page:left");
    const facing = await print("tour", "paper=a5&facing=1");
    expect(facing).toContain("size:148mm 210mm");
    // The wider margin lies at the binding: right on a left page, left on a right one.
    expect(facing).toContain("@page:left{margin:22mm 20mm 21mm 15mm");
    expect(facing).toContain("@page:right{margin:22mm 15mm 21mm 20mm");
    expect(facing).toContain('<option value="a5" selected="">');
  });

  it("follows the margins, the type and the parts that are chosen", async () => {
    const own = await print("tour", "margins=own&top=30&bottom=20&inner=40&outer=10&size=12,5");
    expect(own).toContain("margin:30mm 10mm 20mm 40mm");
    expect(own).toContain("font:12.5pt/1.5 ");
    expect(own).not.toContain('class="sides" hidden');
    const narrow = await print("tour", "margins=narrow&leading=loose");
    expect(narrow).toContain("margin:19.6mm 19.6mm 19.6mm 19.6mm");
    expect(narrow).toContain("font:10.8pt/1.65 ");
    // The numbers wait in the form for whoever goes on from here.
    expect(narrow).toContain('class="sides" hidden');
    expect(narrow).toMatch(/name="inner"[^>]* value="19.6"/);

    const full = await print("tour");
    expect(full).toContain("string(chapter)");
    expect(full).toContain("counter(page)");
    expect(full).toContain('class="front title');
    expect(full).toContain(".concept{break-before:page}");
    const bare = await print("tour", "head=0&number=0&cover=0&contents=0&breaks=0");
    expect(bare).not.toMatch(/string\(chapter\)|content:counter\(page\)|class="front/);
    expect(bare).toContain(".concept{break-before:auto}");
  });

  it("offers the way back only from another layout, and the default only to the admin", async () => {
    const same = await print("tour", "paper=a4", "/settings/print");
    expect(same).not.toMatch(/id="reset"|\/settings\/print/);
    const other = await print("tour", "paper=a5");
    expect(other).toContain('id="reset"');
    expect(other).not.toContain("/settings/print");
    expect(await print("tour", "paper=a5", "/settings/print")).toContain(
      'href="/settings/print?paper=a5&amp;margins=normal&amp;size=&amp;',
    );
  });
});

describe("the parts of a book", () => {
  it("leave out what XML does not allow", () => {
    expect(escapeXml('a\u0000b\u000b\ud800c 🍝 "&"')).toBe("abc 🍝 &quot;&amp;&quot;");
    expect(writeMarkup(toMarkup([<br key="b" />, <p key="p">{false}x</p>]))).toBe(
      "<br/><p>x</p>",
    );
  });

  it("name the file by the title, in any script", () => {
    expect(bookName("Your first: carbonara!")).toBe("Your-first-carbonara");
    expect(bookName("???")).toBe("map");
    expect(bookDisposition("Käse")).toBe(
      "attachment; filename=\"Kase.epub\"; filename*=UTF-8''K%C3%A4se.epub",
    );
  });

  it("know English and German by their frequent words", () => {
    expect(languageOf("The pan is off the heat and that is good for the egg.")).toBe("en");
    expect(
      languageOf("Die Pfanne ist nicht heiß und das Ei ist mit dem Käse in der Schale."),
    ).toBe("de");
    expect(languageOf("1 2 3")).toBeNull();
  });
});
