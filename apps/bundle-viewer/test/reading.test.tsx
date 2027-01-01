import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { closeIndex, getBundle, openIndex, pageByRoute } from "@okfmono/okf-index/read";
import { type BundleScope, configureScope } from "@okfmono/okf-index/scope";
import type { EmbedView } from "@okfmono/okf-react/embed-frame";
import { ReadingPage } from "../src/components/reading-page";
import { en } from "../src/i18n/en";
import { ConceptText } from "../src/components/concept-text";
import { openMap } from "../src/lib/open-map";
import { flatEntries } from "../src/lib/reader-entries";
import { prepareReading, turnTo } from "../src/lib/reading";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * A page in the reading view, rendered on an index of its own: what it takes
 * in, its hazards, also those of another bundle, and how often the request
 * reads the bundle, the outline and the files for it.
 */

const SCP = (title: string) =>
  `---\nokf_version: "0.3"\ntitle: ${title}\nx-okf-scp:\n  profile: "0.2"\n  lang: en\n---\n`;
const concept = (title: string, body: string, more = "", type = "Note") =>
  `---\ntype: ${type}\ntitle: ${title}\n${more}---\n\n${body}\n`;
const hazard = (title: string, id: string, body: string) =>
  concept(
    title,
    body,
    `x-okf-hazard:\n  level: danger\nx-okf-scp:\n  id: urn:example:${id}\n`,
    "OKF-Hazard",
  );
const has = (id: string) => `x-okf-scp:\n  relations:\n    has-hazard: [urn:example:${id}]\n`;

const BUNDLES: Record<string, Record<string, string>> = {
  shop: {
    "index.md": `${SCP("Shop")}\n* [Plain](plain.md)\n`,
    "plain.md": concept("Plain", "Nothing taken in."),
    "part.md": concept(
      "Part",
      "Whole part.\n\n## First\n\nText one.\n\n## Second\n\nText two.",
    ),
    "twice.md": concept(
      "Twice",
      '[Part](part.md "embed")\n\nBetween.\n\n[Part](part.md "embed")',
    ),
    "sections.md": concept(
      "Sections",
      '[One](part.md#first "embed")\n\n[Two](part.md#second "embed")',
    ),
    "outer.md": concept("Outer", 'Outer text.\n\n[Sections](sections.md "embed")'),
    "circle.md": concept("Circle", 'Circle text.\n\n[Back](back.md "embed")'),
    "back.md": concept("Back", 'Back text.\n\n[Circle](circle.md "embed")'),
    "missing.md": concept("Missing", '[Lost](lost.md "embed")'),
    "lost.md": concept("Lost", "Will be gone."),
    "hot.md": hazard("Hot surface", "hot", "Do not touch. See [Part](part.md)."),
    "shown.md": concept("Shown", '[Hot](hot.md "embed")', has("hot")),
    "mentioned.md": concept("Mentioned", "Mind the [Hot surface](hot.md)."),
    "burn.md": hazard("Burn", "burn", "Do not lean on it.\n\n## Avoid\n\nWear gloves."),
    "excerpt.md": concept("Excerpt", '[Avoid](burn.md#avoid "embed")', has("burn")),
    "carrier.md": concept("Carrier", '[Shown](shown.md "embed")', has("hot")),
    "steps.md": concept("Steps", "Step text.\n\n## Rinse\n\nRinse it.", has("steam")),
    "service.md": concept(
      "Service",
      'Service text.\n\n1. [Steps](steps.md "embed")\n\n2. [Again](steps.md#rinse "embed")',
    ),
    "nested.md": concept("Nested", 'Nested text.\n\n[Service](service.md "embed")'),
    "warned.md": concept("Warned", '[Steps](steps.md "embed")', has("steam")),
    "placing.md": concept(
      "Placing",
      '## Cold\n\nCold part.\n\n## Warm\n\n[Hot](hot.md "embed")',
      has("hot"),
    ),
    "cold.md": concept("Cold", '[Cold](placing.md#cold "embed")'),
    "care.md": concept("Care", "* [Service](service.md)", "", "OKF-Map"),
    "far.md": concept("Far", "Far text.", has("steam")),
    "tour.md": concept(
      "Tour",
      "## Start\n\n* [First](way/first.md)\n\n## End\n\n* [Second](way/second.md)",
      "",
      "OKF-Map",
    ),
    "deep.md": concept(
      "Deep",
      "## Part\n\n* [One](one.md)\n  * [Two](two.md)\n\n## More\n\n* [One again](one.md)\n* [Notes](notes.md)\n* [Moved](moved.md)",
      "",
      "OKF-Map",
    ),
    "one.md": concept(
      "One",
      '[Part](part.md "embed")\n\n# Top\n\n[Two](two.md), [its end](two.md#end), [Plain](plain.md).\n\n## Under\n\n[Part](part.md "embed")',
      `description: About one.\nstatus: deprecated\nstale_after: 2020-01-01\ngenerated: { by: "agent/1", at: "2019-01-01T00:00:00Z" }\n${has("steam")}`,
    ),
    "two.md": concept(
      "Two",
      "### Start\n\n[End](#end)\n\n#### End\n\nDone.[^n]\n\n[^n]: Note.",
    ),
    "notes.md": concept("Notes", 'No heading.\n\n[Two](two.md "embed")'),
    "book.md": concept(
      "Book",
      "* [Chapter](chapter/index.md)\n  * [Page](chapter/page.md)\n* [All pages](index.md)\n* [Empty](empty/index.md)\n  * [All pages](index.md)\n* [Plain](plain.md)",
      "",
      "OKF-Map",
    ),
    "chapter/index.md": "# Chapter\n\n* [Page](page.md)\n",
    "chapter/page.md": concept("Page", "## Inside\n\nBack to [the chapter](index.md)."),
    "empty/index.md": "# Empty\n",
    "moved.md": concept(
      "Moved",
      'Before.\n\n[Steam](away/steam.md "embed")\n\n[Gone](gone.md) and after.\n\n[Lost](lost.md "embed")',
      has("steam"),
    ),
    "way/first.md": concept(
      "First",
      '[Second](second.md), [its part](second.md#part), [Plain](../plain.md).\n\n[Aside](aside.md "embed")',
    ),
    "way/second.md": concept("Second", "Text.\n\n## Part\n\nMore."),
    "rule.md": concept(
      "Rule",
      "The rule.",
      'generated: { by: "human:a", at: "2026-08-01T00:00:00Z" }\n',
    ),
    "built.md": concept(
      "Built",
      "On the rule.",
      'generated: { by: "agent/1", at: "2026-06-01T00:00:00Z" }\nverified: { by: "human:a", at: "2026-07-01T00:00:00Z" }\nsources:\n  - { id: rule, resource: /rule.md }\n  - { id: again, resource: rule.md }\n',
    ),
    "checked.md": concept(
      "Checked",
      "On the rule.",
      'generated: { by: "agent/1", at: "2026-06-01T00:00:00Z" }\nverified: { by: "human:a", at: "2026-09-01T00:00:00Z" }\nsources:\n  - { id: rule, resource: /rule.md }\n',
    ),
    "way/aside.md": concept("Aside", "See [Second](second.md)."),
  },
  other: {
    "index.md": `${SCP("Other")}\n* [Steam](steam.md)\n`,
    "steam.md": hazard("Steam", "steam", "Keep away. See [Valve](valve.md)."),
    "valve.md": concept("Valve", "A valve."),
  },
};

// The library of the application is not configured here; every bundle of the index is in it.
vi.mock("../src/lib/load", async () => {
  const { getBundle } = await import("@okfmono/okf-index/read");
  return {
    loadLibrary: async () => ({}),
    bundleOf: (_: unknown, slug: string) => getBundle(slug),
  };
});

describe("a page in the reading view", () => {
  let restore: () => void;
  let roots: Record<string, string>;
  let build: () => void;
  beforeAll(() => {
    const dir = tempDir("reading");
    roots = Object.fromEntries(
      Object.entries(BUNDLES).map(([name, files]) => [name, makeBundle(files, name)]),
    );
    restore = setIndex(dir, roots);
    build = () => {
      // Windows cannot replace an open file; the viewer closes it as well.
      closeIndex();
      buildIndex(
        Object.entries(roots).map(([name, root]) => ({
          name,
          directory: `local/${name}`,
          root,
          source: "",
          location: name,
          commit: null,
          rank: 0,
        })),
        path.join(dir, "index.sqlite"),
      );
    };
    build();
    fs.rmSync(path.join(roots.shop, "lost.md"));
  });
  beforeEach(() => {
    vi.stubEnv("OKF_DATA", tempDir("reading-data"));
  });
  afterEach(() => {
    configureScope(null);
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  const read = (route: string) =>
    prepareReading(getBundle("shop")!, pageByRoute("shop", route)!);
  const render = (
    route: string,
    view: EmbedView = "resolved",
    comments: ReadonlyMap<string, number> = new Map(),
    map: string | null = null,
  ) =>
    renderToStaticMarkup(
      <ReadingPage
        reading={read(route)}
        folders={[]}
        map={map}
        embeds={{ view, action: () => {}, comments }}
        locale="en"
        t={en}
      />,
    );
  const taken = (route: string) => read(route).embedded.map((p) => p.file);
  const count = (html: string, part: string) => html.split(part).length - 1;

  it("knows what it takes in: each page once, nested ones, no circle, nothing unreadable", () => {
    expect(taken("plain")).toEqual([]);
    expect(taken("twice")).toEqual(["part.md"]);
    expect(taken("sections")).toEqual(["part.md"]);
    expect(taken("outer")).toEqual(["sections.md", "part.md"]);
    expect(taken("circle")).toEqual(["back.md"]);
    expect(taken("missing")).toEqual([]);
  });

  it("sets each occurrence in, with its own section and comments", () => {
    expect(count(render("twice"), "Whole part.")).toBe(2);
    const sections = render("sections", "resolved", new Map([["part.md", 3]]));
    expect(count(sections, "Text one.")).toBe(1);
    expect(count(sections, "Text two.")).toBe(1);
    expect(sections).not.toContain("Whole part.");
    expect(count(sections, 'data-embed-comments="3"')).toBe(2);
    expect(count(render("outer"), "Text two.")).toBe(1);
  });

  it("names a source that changed after the check, and leaves the tier", () => {
    const html = render("built");
    expect(count(html, "okf-notice--source-changed")).toBe(1);
    expect(html).toMatch(
      /okf-notice--source-changed.*?Source changed since the check:<\/strong> <span><a href="[^"]*\/rule">Rule<\/a>/,
    );
    // Two entries name the same page: one line above the text, a mark at each entry.
    expect(count(html.split("okf-notice--source-changed")[1].split("</p>")[0], "<a ")).toBe(1);
    expect(count(html, "okf-marker--source-changed")).toBe(2);
    expect(html).toContain("okf-badge--human-reviewed");
    expect(render("checked")).not.toContain("source-changed");
    expect(render("plain")).not.toContain("source-changed");
  });

  it("leaves a link where a circle closes or the source is gone", () => {
    const circle = render("circle");
    expect(count(circle, "Back text.")).toBe(1);
    expect(count(circle, "Circle text.")).toBe(1);
    expect(circle).toMatch(/href="[^"]*\/circle"/);
    expect(render("missing")).toMatch(/href="[^"]*\/lost"/);
  });

  it("keeps the links and the choice of the view in source mode", () => {
    const html = render("twice", "source");
    expect(html).not.toContain("Whole part.");
    expect(html).toMatch(/href="[^"]*\/part"/);
    expect(html).toContain(en.reading.embeds.source);
    expect(render("plain")).not.toContain(en.reading.embeds.source);
  });

  it("shows a hazard once, in the text or above it", () => {
    expect(count(render("shown"), "Do not touch.")).toBe(1);
    expect(render("shown")).not.toContain("data-page-hazards");
    const source = render("shown", "source");
    expect(count(source, "Do not touch.")).toBe(1);
    expect(source).toContain("data-page-hazards");
  });

  it("keeps a hazard above a text that only links it", () => {
    const html = render("mentioned");
    expect(count(html, "Do not touch.")).toBe(1);
    expect(html.indexOf("Do not touch.")).toBeLessThan(html.indexOf("Mind the"));
  });

  it("keeps a hazard above a text that takes in only a section of it", () => {
    const html = render("excerpt");
    expect(html).toContain("data-page-hazards");
    expect(count(html, "Do not lean on it.")).toBe(1);
    expect(html).toContain('data-okf-hazard="danger"');
  });

  it("shows a hazard once that stands in the text of an embedded page", () => {
    const html = render("carrier");
    expect(count(html, "Do not touch.")).toBe(1);
    expect(html).not.toContain("data-page-hazards");
  });

  it("shows a hazard of an embedded page once, before its text", () => {
    for (const route of ["service", "nested"]) {
      const html = render(route);
      expect(count(html, "Keep away.")).toBe(1);
      expect(html.indexOf(" text.</p>")).toBeLessThan(html.indexOf("Keep away."));
      expect(html.indexOf("Keep away.")).toBeLessThan(html.indexOf("Step text."));
      // With the links in place of the texts there are no steps to warn about.
      expect(render(route, "source")).not.toContain("Keep away.");
    }
  });

  it("does not repeat a hazard the page has itself before an embedded text", () => {
    const html = render("warned");
    expect(count(html, "Keep away.")).toBe(1);
    expect(html.indexOf("Keep away.")).toBeLessThan(html.indexOf("data-comment-body"));
  });

  it("leaves out a hazard that the embedded page places in another section", () => {
    expect(render("cold")).toContain("Cold part.");
    expect(render("cold")).not.toContain("Do not touch.");
  });

  it("sets a hazard in the place of an embed without a target, unless the reader wants the links", () => {
    const html = render("moved");
    expect(html.match(/Keep away\./g)).toHaveLength(1);
    expect(html).not.toContain("data-page-hazards");
    expect(html.indexOf("Before.")).toBeLessThan(html.indexOf("Keep away."));
    // The reader can choose the links here as well.
    expect(html).toContain(en.reading.embeds.source);
    const source = render("moved", "source");
    expect(source.match(/Keep away\./g)).toHaveLength(1);
    expect(source).toContain("data-page-hazards");
    expect(source).toContain(en.reading.embeds.source);
  });

  it("resolves a hazard of another bundle there, and only for who sees that bundle", () => {
    const html = render("far");
    expect(html).toContain("Keep away.");
    expect(html).toMatch(/href="[^"]*other[^"]*\/valve"/);
    const hide: BundleScope = (b) => b.slug !== "other";
    configureScope(() => hide);
    expect(render("far")).not.toContain("Keep away.");
    expect(read("far").viewOf("other")).toBeNull();
    configureScope(null);
    expect(render("far")).toContain("Keep away.");
  });

  it("stays in the map with every link to a page the map holds", () => {
    const text = (html: string) => html.slice(html.indexOf("data-comment-body"));
    const links = (html: string) =>
      [...html.matchAll(/href="[^"]*?\/read\/shop\/([^"]*)"/g)].map((m) => m[1]);
    const inMap = render("way/first", "resolved", undefined, "tour");
    expect(links(text(inMap)).slice(0, 5)).toEqual([
      "way/second?map=tour",
      "way/second?map=tour#part",
      "plain",
      "way/aside",
      "way/second?map=tour",
    ]);
    // Without the map the same page keeps the folders.
    expect(render("way/first")).not.toContain("?map=");
    // The page of a map leads into it, and a page beside the map shows the folders.
    expect(links(text(render("tour"))).slice(0, 2)).toEqual([
      "way/first?map=tour",
      "way/second?map=tour",
    ]);
    expect(render("plain", "resolved", undefined, "tour")).not.toContain("?map=");
  });

  it("reads each bundle, its outline and each file once", () => {
    const prepare = vi.spyOn(openIndex()!, "prepare");
    const files = vi.spyOn(fs, "readFileSync");
    const reads = (route: string) => {
      prepare.mockClear();
      files.mockClear();
      render(route);
      const sql = prepare.mock.calls.map(([q]) => q);
      return {
        pages: sql.filter((q) => /FROM page WHERE bundle = \? ORDER BY file/.test(q)).length,
        concepts: sql.filter((q) => /FROM page WHERE bundle = \? AND kind = \?/.test(q)).length,
        outlines: sql.filter((q) => /FROM node/.test(q)).length,
        files: files.mock.calls.filter(([f]) => String(f).endsWith(".md")).length,
      };
    };
    expect(reads("plain")).toEqual({ pages: 1, concepts: 0, outlines: 1, files: 1 });
    expect(reads("twice")).toEqual({ pages: 1, concepts: 0, outlines: 1, files: 2 });
    expect(reads("outer")).toEqual({ pages: 1, concepts: 0, outlines: 1, files: 3 });
    // The hazard stands in another bundle, which is read once as well.
    expect(reads("far")).toEqual({ pages: 2, concepts: 0, outlines: 2, files: 2 });
  });

  it("keeps nothing from one request to the next, also when the index is replaced", () => {
    expect(render("plain")).toContain("Nothing taken in.");
    const file = path.join(roots.shop, "plain.md");
    fs.writeFileSync(file, concept("Renamed", '[Part](part.md "embed")'));
    build();
    const html = render("plain");
    expect(html).toContain("Renamed</h1>");
    expect(html).not.toContain("Nothing taken in.");
    expect(html).toContain("Whole part.");
  });

  describe("the reader of a map", () => {
    const open = async () => (await openMap("shop", "deep"))!;
    const text = async (id: string, map = "deep") => {
      const o = (await openMap("shop", map))!;
      const entry = flatEntries(o.entries).find((e) => e.id === id)!;
      return renderToStaticMarkup(
        <ConceptText
          reading={turnTo(o.reading, o.reading.view.byId.get(entry.pageId!)!)}
          entry={entry}
          anchors={o.anchors}
          embeds="resolved"
          t={en}
        />,
      );
    };
    /** The headings of a text with their levels, in order. */
    const headings = (html: string) =>
      [...html.matchAll(/<h(\d)[^>]*>(.*?)<\/h\d>/g)].map((m) => `${m[1]} ${m[2]}`);

    it("gives each entry its level and an ID of its own", async () => {
      expect(
        flatEntries((await open()).entries).map((e) => [e.level, e.title, e.pageId !== null]),
      ).toEqual([
        [2, "Part", false],
        [3, "One", true],
        [4, "Two", true],
        [2, "More", false],
        [3, "One again", true],
        [3, "Notes", true],
        [3, "Moved", true],
      ]);
      const ids = flatEntries((await open()).entries).map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain("entry-one");
    });

    it("sets the headings of a concept below its entry, whatever level they begin at", async () => {
      // An embed before the first heading stands below the entry as well.
      expect(headings(await text("entry-one"))).toEqual([
        "4 First",
        "4 Second",
        "4 Top",
        "5 Under",
        "6 First",
        "6 Second",
      ]);
      expect(headings(await text("entry-two"))).toEqual(["5 Start", "6 End", "5 Footnotes"]);
      expect(headings(await text("entry-notes"))).toEqual(["4 Start", "5 End", "4 Footnotes"]);
    });

    it("leads a link to a page of the map to its entry, any other to its page", async () => {
      const html = await text("entry-one");
      expect(html).toContain('href="#entry-two"');
      expect(html).toContain('href="#entry-two--end"');
      expect(html).toContain('href="/read/shop/plain"');
      expect(await text("entry-two")).toContain('id="entry-two--end"');
      expect(await text("entry-two")).toContain('href="#entry-two--end"');
    });

    it("shows the text alone: no trust, notice, description or frame of an embed", async () => {
      const html = await text("entry-one");
      expect(html).toContain("Whole part.");
      expect(html).not.toMatch(
        /okf-badge|okf-notice|okf-banner|okf-embed__|About one|Open the/,
      );
    });

    it("shows the hazards of a concept", async () => {
      expect(await text("entry-one")).toContain("Keep away.");
    });

    it("shows a hazard of an embedded page once, before its text", async () => {
      const html = await text("entry-service", "care");
      expect(count(html, "Keep away.")).toBe(1);
      expect(html.indexOf("Service text.")).toBeLessThan(html.indexOf("Keep away."));
      expect(html.indexOf("Keep away.")).toBeLessThan(html.indexOf("Step text."));
    });

    it("sets a hazard once in the place of an embed without a target, and marks no dead link", async () => {
      const html = await text("entry-moved");
      expect(html.match(/Keep away\./g)).toHaveLength(1);
      expect(html).not.toContain("data-page-hazards");
      expect(html.indexOf("Before.")).toBeLessThan(html.indexOf("Keep away."));
      expect(html.indexOf("Keep away.")).toBeLessThan(html.indexOf("Gone and after."));
      expect(html).toContain(">Lost</p>");
      expect(html).not.toContain("okf-link--broken");
      // On the page itself the dead links stay marked.
      expect(render("moved")).toContain("okf-link--broken");
    });

    it("opens no index page: it is the group of its entries, or left out without any", async () => {
      const book = (await openMap("shop", "book"))!;
      expect(
        flatEntries(book.entries).map((e) => [e.level, e.title, e.pageId !== null]),
      ).toEqual([
        [2, "Chapter", false],
        [3, "Page", true],
        [2, "Plain", true],
      ]);
      // A link to the index page leads to its group, and its page to that place.
      expect(book.anchors.get("chapter/index.md")).toBe(book.entries[0].id);
      expect(book.anchors.has("index.md")).toBe(false);
      expect(render("chapter", "resolved", undefined, "book")).toContain(
        `href="/bundles/shop/reader/book#${book.entries[0].id}"`,
      );
    });

    it("reads an index as the map it makes, with plain addresses", async () => {
      const root = (await openMap("shop", ""))!;
      expect(root.isIndex).toBe(true);
      expect(root.map).toMatchObject({ route: "", title: "Shop" });
      expect(flatEntries(root.entries).map((e) => [e.level, e.title])).toEqual([[2, "Plain"]]);
      const chapter = (await openMap("shop", "chapter"))!;
      expect(chapter.entries.map((e) => e.id)).toEqual(["entry-chapter/page"]);
      expect(chapter.reading.view.along).toBeUndefined();
      expect((await openMap("shop", "deep"))!.isIndex).toBe(false);
    });

    it("offers the reader on an index that lists a page", () => {
      expect(render("")).toContain('href="/bundles/shop/reader"');
      expect(render("chapter")).toContain('href="/bundles/shop/reader/chapter"');
      expect(render("empty")).not.toContain("/reader");
    });

    it("knows no reader for a page that is no map, or a bundle that is hidden", async () => {
      expect(await openMap("shop", "one")).toBeNull();
      expect(await openMap("nowhere", "deep")).toBeNull();
    });

    it("is offered beside the page read along the map, at its place", () => {
      expect(render("two", "resolved", undefined, "deep")).toContain(
        'href="/bundles/shop/reader/deep#entry-two"',
      );
      expect(render("deep")).toContain('href="/bundles/shop/reader/deep"');
      expect(render("two")).not.toContain("/reader/");
    });
  });
});
