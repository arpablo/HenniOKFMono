import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { indexConfig } from "@okfmono/okf-index/config";
import { buildIndex } from "@okfmono/okf-index/build";
import { closeIndex, getPage, pageByRoute } from "@okfmono/okf-index/read";
import {
  type SearchFilter,
  countHits,
  ftsAnyQuery,
  ftsQuery,
  markersOf,
  rankable,
  readFilter,
  replacementOf,
  search,
  searchDocuments,
  segments,
  suggestions,
} from "@okfmono/okf-index/search";
import {
  FIXTURES,
  cleanUp,
  makeBundle,
  setIndex,
  tempDir,
} from "../../../test-support/helpers";

/**
 * The full-text search with the facets of trust and lifecycle and
 * "Current only", against
 * the index of the fixtures and of a small bundle of its own.
 */

const NOW = new Date("2026-06-01T00:00:00Z");
const LATER = new Date("2027-06-01T00:00:00Z");

describe("the query", () => {
  it("every term as a quoted prefix; the syntax of FTS5 has no effect", () => {
    expect(ftsQuery("mount lamp")).toBe('"mount"* "lamp"*');
    expect(ftsQuery('a "b" OR title:x')).toBe('"a"* "b"* "OR"* "title:x"*');
    expect(ftsQuery("x")).toBeNull();
    expect(ftsQuery("  ")).toBeNull();
    expect(ftsQuery("y".repeat(201))).toBeNull();
    expect(ftsQuery("lamp", "title")).toBe('{title} : ("lamp"*)');
  });

  it("words quoted together are a phrase, without a prefix", () => {
    expect(ftsQuery('"wipe  the" shade')).toBe('"wipe the" "shade"*');
    expect(ftsQuery('wipe "the shade')).toBe('"wipe"* "the"* "shade"*');
  });

  it("the query for any word leaves out the stop words and joins with OR", () => {
    expect(ftsAnyQuery("How do I wipe the shade?")).toBe('"wipe"* OR "shade?"*');
    expect(ftsAnyQuery("Wie entkalke ich die Maschine?")).toBe('"entkalke"* OR "Maschine?"*');
    expect(ftsAnyQuery('clean the "water tank" ?')).toBe('"clean"* OR "water tank"');
    // One word left after the stop words still finds more than every word together.
    expect(ftsAnyQuery("the shade")).toBe('"shade"*');
    // Only stop words: they are all there is to look for.
    expect(ftsAnyQuery("what is the")).toBe('"what"* OR "is"* OR "the"*');
    // One term finds the same either way.
    expect(ftsAnyQuery("shade")).toBeNull();
    expect(ftsAnyQuery("x")).toBeNull();
  });

  it("splits the excerpt into segments with the match marked", () => {
    expect(segments("a \u0002b\u0003 c")).toEqual([
      { text: "a " },
      { text: "b", mark: true },
      { text: " c" },
    ]);
  });

  it("reads the facets of an address; an unknown value counts as not set", () => {
    const f = readFilter(
      new URLSearchParams("status=deprecated&tier=human-reviewed&stale=maybe&current=1"),
    );
    expect(f).toMatchObject({
      status: "deprecated",
      tier: "human-reviewed",
      stale: null,
      current: true,
    });
  });
});

describe("with the fixtures in the index", () => {
  let restore: () => void;
  beforeAll(() => {
    restore = setIndex(tempDir("search"));
    const own = makeBundle(
      {
        "index.md": "---\ntitle: Übersicht der Lampe\n---\n\nDie Übersicht.\n",
        "care.md":
          "---\ntype: Procedure\ntitle: Care\ntags: [cleaning]\n---\n\n# Care\n\nWipe the shade.\n\n```sh\nsecretcommand\n```\n",
        "draft.md":
          "---\ntype: Procedure\ntitle: Polishing\nstatus: draft\n---\n\nPolish the shade.\n",
        "odd.md":
          "---\ntype: Procedure\ntitle: Odd shade\nstatus: Stable\n---\n\nAn odd shade.\n",
      },
      "lamp",
    );
    const locations = [
      ...["okf-acme-retail", "okf-appendix-a"].map((name) => ({
        name,
        directory: name,
        root: path.join(FIXTURES, name),
      })),
      { name: "lamp", directory: "lamp", root: own },
    ].map((l) => ({ ...l, source: "", location: l.name, commit: null, rank: 0 }));
    buildIndex(locations, indexConfig().indexFile());
  });
  afterAll(() => {
    closeIndex();
    restore();
    cleanUp();
  });

  it("finds by the start of a word; the title weighs most", () => {
    const r = search("reven", { bundle: "okf-acme-retail" }, 50, 0, NOW)!;
    expect(r.hits[0].title).toBe("Revenue");
    expect(r.hits[0].href).toBe("/read/okf-acme-retail/metrics/revenue");
    expect(r.hits[0].type).toBe("Metric");
    expect(r.total).toBeGreaterThan(1);
  });

  it("keeps pages without language metadata available through a separate filter", () => {
    const filter = readFilter(new URLSearchParams("language=unknown"));
    const all = search("shade", {}, 50, 0, NOW)!;
    expect(all.total).toBeGreaterThan(0);
    expect(search("shade", filter, 50, 0, NOW)!.total).toBe(all.total);
    const german = search("shade", { language: "de" }, 50, 0, NOW)!;
    expect(german.total).toBe(0);
    expect(german.facets.language).toEqual([
      { value: "unknown", title: "unknown", count: all.total },
    ]);
  });

  it("all terms must occur", () => {
    expect(search("revenue polish", {}, 50, 0, NOW)!.total).toBe(0);
  });

  it("a phrase is found as a whole", () => {
    const r = search('"wipe the shade"', {}, 50, 0, NOW)!;
    expect(r.hits.map((h) => h.title)).toEqual(["Care"]);
    expect(search('"shade the wipe"', {}, 50, 0, NOW)!.total).toBe(0);
  });

  it("with anyWord the pages with any of the words follow, and the mode says so", () => {
    const asked = { anyWord: true };
    expect(search("revenue polish", {}, 50, 0, NOW)!.mode).toBe("all-words");
    const mixed = search("revenue polish", {}, 50, 0, NOW, asked)!;
    expect(mixed.mode).toBe("any-word");
    expect(mixed.hits.map((h) => h.title)).toEqual(
      expect.arrayContaining(["Revenue", "Polishing"]),
    );

    const question = search("How do I wipe the shade?", { bundle: "lamp" }, 50, 0, NOW, asked)!;
    expect(question.mode).toBe("any-word");
    expect(question.hits[0].title).toBe("Care");
    expect(question.total).toBe(3);

    // The page with every word stays in front.
    const odd = search("odd shade", { bundle: "lamp" }, 50, 0, NOW, asked)!;
    expect(odd.mode).toBe("any-word");
    expect(odd.hits[0].title).toBe("Odd shade");
    expect(odd.total).toBe(3);
    expect(new Set(odd.hits.map((h) => h.pageId)).size).toBe(3);
  });

  it("anyWord adds nothing when enough pages hold every word, or none holds any", () => {
    const asked = { anyWord: true };
    const enough = search("odd shade", { bundle: "lamp" }, 1, 0, NOW, asked)!;
    expect(enough.mode).toBe("all-words");
    expect(enough.total).toBe(1);
    const none = search("zzzabsent qqqabsent", {}, 50, 0, NOW, asked)!;
    expect(none.mode).toBe("all-words");
    expect(none.total).toBe(0);
    // Every page of a result is of one mode: the limit decides, not the offset.
    expect(search("odd shade", { bundle: "lamp" }, 1, 1, NOW, asked)!.mode).toBe("all-words");
    const second = search("odd shade", { bundle: "lamp" }, 2, 2, NOW, asked)!;
    expect(second.mode).toBe("any-word");
    expect(second.total).toBe(3);
    expect(second.hits).toHaveLength(1);
    // The filters hold for the pages that follow too.
    const other = search("odd shade", { bundle: "okf-appendix-a" }, 50, 0, NOW, asked)!;
    expect(other.hits.every((h) => h.bundle === "okf-appendix-a")).toBe(true);
  });

  it("with correct the closest word stands in for one on no page", () => {
    const asked = { correct: true };
    expect(search("poilshing", {}, 50, 0, NOW)!.total).toBe(0);
    const swapped = search("poilshing", {}, 50, 0, NOW, asked)!;
    expect(swapped.corrected).toEqual([{ from: "poilshing", to: "polishing" }]);
    expect(swapped.hits.map((h) => h.title)).toContain("Polishing");
    // Only the word that stands on no page changes, without the signs at its ends.
    const mixed = search("wipe the Shaed?", { bundle: "lamp" }, 50, 0, NOW, asked)!;
    expect(mixed.corrected).toEqual([{ from: "Shaed", to: "shade" }]);
    expect(mixed.hits[0].title).toBe("Care");
    // The start of a word is found and stays; a phrase and a short word stay too.
    expect(search("polis", {}, 50, 0, NOW, asked)!.corrected).toEqual([]);
    expect(search('"wipe teh shade"', {}, 50, 0, NOW, asked)!.corrected).toEqual([]);
    expect(search("oda", {}, 50, 0, NOW, asked)!.corrected).toEqual([]);
    expect(search("zzzabsent", {}, 50, 0, NOW, asked)!).toMatchObject({
      corrected: [],
      total: 0,
    });
  });

  it("with close the pages close in meaning follow those with every word", () => {
    const all = searchDocuments().filter((d) => d.bundle === "lamp");
    const care = search("wipe", { bundle: "lamp" }, 50, 0, NOW)!.hits[0];
    const other = all.find((d) => d.pageId !== care.pageId && !/wipe/i.test(d.text))!;
    const close = [
      { bundle: "lamp", pageId: other.pageId, start: 0 },
      { bundle: "lamp", pageId: care.pageId, start: 0 },
      { bundle: "lamp", pageId: "no-such-page", start: 0 },
    ];
    const r = search("wipe", { bundle: "lamp" }, 50, 0, NOW, { close })!;
    expect(r.mode).toBe("hybrid");
    expect(r.hits.map((h) => h.pageId)).toEqual([care.pageId, other.pageId]);
    // The hit of the word keeps its mark, the other shows its text without one.
    expect(r.hits[0].excerpt.some((s) => s.mark)).toBe(true);
    expect(r.hits[1].excerpt.some((s) => s.mark)).toBe(false);
    expect(r).toMatchObject({ total: 2, byWords: 1 });
    // The counts of the bundles stay those of the words.
    expect(r.bundles).toEqual([{ value: "lamp", title: expect.any(String), count: 1 }]);
    // Enough pages with every word: nothing is added.
    expect(search("wipe", { bundle: "lamp" }, 1, 0, NOW, { close })!).toMatchObject({
      mode: "all-words",
      total: 1,
    });
    // A filter holds for them too, whatever the ranking names.
    expect(search("wipe", { bundle: "okf-acme-retail" }, 50, 0, NOW, { close })!.total).toBe(0);
    // Nothing found by words: the pages close in meaning stand alone.
    expect(search("zzzabsent", {}, 50, 0, NOW, { close })!).toMatchObject({
      mode: "hybrid",
      total: 2,
      byWords: 0,
      bundles: [],
    });
  });

  it("rankable lets a ranking choose only among the pages of the filter", () => {
    const pages = searchDocuments();
    const filters: SearchFilter[] = [
      {},
      { bundle: "okf-acme-retail" },
      { bundles: new Set(["lamp"]) },
      { type: "Metric" },
      { status: "deprecated" },
      { tier: "human-reviewed" },
      { stale: "no" },
      { language: "unknown" },
      { language: "de" },
      { tags: ["Margin "] },
      { tags: ["margin", "finance"], type: "Metric" },
      { tags: ["no such tag"] },
    ];
    for (const filter of filters) {
      const may = rankable(filter, NOW);
      const chosen = pages.filter((p) => may(p.bundle, p.pageId));
      const close = pages.map((p) => ({ bundle: p.bundle, pageId: p.pageId, start: 0 }));
      const found = search("zzzabsent", filter, 1000, 0, NOW, { close })!;
      expect(found.total, JSON.stringify(filter)).toBe(chosen.length);
    }
    const current = rankable({ current: true }, NOW);
    const legacy = pageByRoute("okf-acme-retail", "metrics/gross-margin-legacy")!;
    expect(current("okf-acme-retail", legacy.pageId)).toBe(false);
  });

  it("tags narrow the hits before the limit, whatever their spelling", () => {
    const all = search("margin", {}, 1000, 0, NOW)!;
    const carries = (h: { bundle: string; pageId: string }) =>
      getPage(h.bundle, h.pageId)!.tags.some((t) => t.toLowerCase() === "margin");
    const wanted = all.hits.filter(carries);
    expect(wanted.length).toBeGreaterThan(1);
    expect(wanted.length).toBeLessThan(all.total);
    const tagged = search("margin", { tags: [" MARGIN"] }, 1, 0, NOW)!;
    expect(tagged).toMatchObject({ total: wanted.length, hits: [wanted[0]] });
    expect(countHits("margin", { tags: ["margin"] }, NOW)).toBe(wanted.length);
    // Every tag must stand on the page; an empty list narrows nothing.
    expect(search("margin", { tags: ["margin", "no such tag"] }, 5, 0, NOW)!.total).toBe(0);
    expect(search("margin", { tags: [] }, 5, 0, NOW)!.total).toBe(all.total);
    // "Current only" puts the replacement in place first; then its tags count.
    const current = search("margin", { tags: ["margin"], current: true }, 50, 0, NOW)!;
    expect(current.hits.every(carries)).toBe(true);
    expect(current.hits.some((h) => h.markers.deprecated)).toBe(false);
  });

  it("case and diacritics do not matter; the transliteration does", () => {
    expect(search("ubersicht", {}, 50, 0, NOW)!.hits.map((h) => h.title)).toContain(
      "Übersicht der Lampe",
    );
    expect(search("uebersicht", {}, 50, 0, NOW)!.total).toBe(0);
  });

  it("searches tags and text, not code blocks and not the heading of the title", () => {
    expect(search("cleaning", { bundle: "lamp" }, 50, 0, NOW)!.hits[0].title).toBe("Care");
    expect(search("secretcommand", {}, 50, 0, NOW)!.total).toBe(0);
    const care = search("wipe", { bundle: "lamp" }, 50, 0, NOW)!.hits[0];
    expect(care.excerpt.map((s) => s.text).join("")).not.toMatch(/^Care/);
  });

  it("counts per bundle before the bundle filter; a bundle filter narrows", () => {
    const all = search("revenue", {}, 50, 0, NOW)!;
    expect(all.bundles.map((b) => b.value).sort()).toEqual([
      "okf-acme-retail",
      "okf-appendix-a",
    ]);
    const one = search("revenue", { bundle: "okf-appendix-a" }, 50, 0, NOW)!;
    expect(one.hits.every((h) => h.bundle === "okf-appendix-a")).toBe(true);
    expect(one.bundles).toEqual(all.bundles);
    expect(search("revenue", { bundle: "../x" }, 50, 0, NOW)!.hits).toEqual([]);
  });

  it("a set of bundles, as from a folder, limits the hits, not the counts per bundle", () => {
    const r = search("revenue", { bundles: new Set(["okf-appendix-a"]) }, 50, 0, NOW)!;
    expect(new Set(r.hits.map((h) => h.bundle))).toEqual(new Set(["okf-appendix-a"]));
    expect(r.bundles.map((b) => b.value)).toEqual(["okf-acme-retail", "okf-appendix-a"]);
    expect(search("revenue", { bundles: new Set() }, 50, 0, NOW)!.total).toBe(0);
  });

  it("the facets: type, status, tier; other kinds drop out once one is set", () => {
    const r = search("margin", {}, 50, 0, NOW)!;
    expect(r.facets.status.map((f) => f.value)).toContain("deprecated");
    expect(r.hits.some((h) => h.kind === "index")).toBe(true);
    const deprecated = search("margin", { status: "deprecated" }, 50, 0, NOW)!;
    expect(deprecated.hits.map((h) => h.title)).toEqual(["Gross Margin (legacy, pre-FY2026)"]);
    const metrics = search("margin", { type: "Metric" }, 50, 0, NOW)!;
    expect(metrics.hits.every((h) => h.type === "Metric")).toBe(true);
    const human = search("margin", { tier: "human-reviewed" }, 50, 0, NOW)!;
    expect(human.hits.length).toBeGreaterThan(0);
    expect(human.hits.every((h) => h.markers.tier === "human-reviewed")).toBe(true);
    expect(search("polish", { status: "draft" }, 50, 0, NOW)!.hits[0].markers.draft).toBe(true);
    expect(search("odd", { status: "unknown" }, 50, 0, NOW)!.hits[0].markers.status).toBe(
      "Stable",
    );
  });

  it("staleness is computed at query time from stale_after and now", () => {
    const before = search("revenue", { stale: "yes" }, 50, 0, NOW)!;
    const after = search("revenue", { stale: "yes" }, 50, 0, LATER)!;
    expect(before.total).toBeLessThan(after.total);
    expect(after.hits.every((h) => h.markers.stale === "stale")).toBe(true);
  });

  it("Current only: no deprecated or unknown status, the end of the chain instead, once", () => {
    const off = search("legacy", {}, 50, 0, NOW)!;
    expect(off.hits.map((h) => h.title)).toContain("Gross Margin (legacy, pre-FY2026)");
    const on = search("legacy", { current: true }, 50, 0, NOW)!;
    const titles = on.hits.map((h) => h.title);
    expect(titles).not.toContain("Gross Margin (legacy, pre-FY2026)");
    // The replacement is a hit already: it stands once, without the mark.
    expect(titles.filter((t) => t === "Gross Margin")).toHaveLength(1);
    const only = search("retired", { current: true }, 50, 0, NOW)!;
    expect(only.hits).toHaveLength(1);
    expect(only.hits[0]).toMatchObject({
      title: "Gross Margin",
      replacementFor: "Gross Margin (legacy, pre-FY2026)",
    });
    expect(search("odd", { current: true }, 50, 0, NOW)!.total).toBe(0);
    // A draft counts as current and keeps its badge.
    expect(search("polish", { current: true }, 50, 0, NOW)!.hits[0].markers.draft).toBe(true);
  });

  it("follows superseded_by to the first page that is not deprecated", () => {
    const legacy = pageByRoute("okf-acme-retail", "metrics/gross-margin-legacy")!;
    expect(replacementOf(legacy)?.title).toBe("Gross Margin");
    const live = pageByRoute("okf-acme-retail", "metrics/gross-margin")!;
    expect(replacementOf(live)).toBeNull();
  });

  it("the markers: tier only where the bundle uses trust fields", () => {
    const revenue = pageByRoute("okf-acme-retail", "metrics/revenue")!;
    expect(markersOf(revenue, true, NOW).tier).toBe("human-reviewed");
    expect(markersOf(revenue, false, NOW).tier).toBeNull();
    const index = getPage("okf-acme-retail", pageByRoute("okf-acme-retail", "")!.pageId)!;
    expect(markersOf(index, true, NOW)).toMatchObject({ tier: null, deprecated: false });
  });

  it("pages through the results", () => {
    const all = search("revenue", {}, 50, 0, NOW)!;
    const second = search("revenue", {}, 1, 1, NOW)!;
    expect(second.hits).toHaveLength(1);
    expect(second.hits[0].pageId).toBe(all.hits[1].pageId);
    expect(second.total).toBe(all.total);
  });

  it("a page of hits is the same part of the whole result, excerpts and places included", () => {
    const asked = { anyWord: true };
    for (const [q, filter] of [
      ["revenue", {}],
      ["revenue shade", {}],
      ["retired revenue", { current: true }],
    ] as [string, SearchFilter][]) {
      const all = search(q, filter, 1000, 0, NOW, asked)!;
      expect(all.hits).toHaveLength(all.total);
      expect(all.hits.some((h) => h.excerpt.some((s) => s.mark))).toBe(true);
      const paged = Array.from(
        { length: all.total },
        // The limit decides the mode, so it stays above the pages with every word.
        (_, i) => search(q, filter, 1000, i, NOW, asked)!.hits[0],
      );
      expect(paged).toEqual(all.hits);
    }
  });

  it("countHits is the total of the search, with every filter", () => {
    const filters: SearchFilter[] = [
      {},
      { bundle: "lamp" },
      { bundle: "../x" },
      { bundles: new Set(["okf-appendix-a"]) },
      { bundles: new Set() },
      { current: true },
      { status: "deprecated" },
      { tier: "human-reviewed" },
      { stale: "yes" },
      { type: "Metric" },
      { language: "de" },
      { language: "unknown", bundle: "okf-acme-retail" },
    ];
    for (const q of ["revenue", "legacy", "retired", "shade", "zzzabsent", "x"]) {
      for (const filter of filters) {
        expect(countHits(q, filter, NOW)).toBe(search(q, filter, 1, 0, NOW)!.total);
      }
    }
  });

  it("suggestions come from titles only, at most eight", () => {
    const s = suggestions("gross")!;
    expect(s.length).toBeGreaterThan(0);
    expect(s.length).toBeLessThanOrEqual(8);
    expect(s.every((x) => /gross/i.test(x.title))).toBe(true);
    expect(suggestions("x")).toEqual([]);
  });

  it("suggestions keep to one bundle when asked", () => {
    const all = suggestions("gross")!;
    const slug = all[0].href.split("/")[2];
    expect(suggestions("gross", 8, slug)!.length).toBeGreaterThan(0);
    expect(suggestions("gross", 8, "no-such-bundle")).toEqual([]);
    expect(suggestions("gross", 8, [slug, "no-such-bundle"])!.length).toBeGreaterThan(0);
    expect(suggestions("gross", 8, [])).toEqual([]);
  });
});

describe("without an index", () => {
  it("search and suggestions say so with null", () => {
    const restore = setIndex(tempDir("search-empty"));
    try {
      closeIndex();
      expect(search("revenue")).toBeNull();
      expect(countHits("revenue")).toBeNull();
      expect(suggestions("revenue")).toBeNull();
    } finally {
      restore();
      cleanUp();
    }
  });
});
