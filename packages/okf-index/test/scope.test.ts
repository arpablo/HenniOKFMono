import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleIdentity } from "@okfmono/okf-index/identity";
import {
  bundleVisible,
  getBundle,
  getPage,
  hiddenBundles,
  listBundles,
  listFindings,
  listMedia,
  listPages,
  outline,
} from "@okfmono/okf-index/read";
import { search, suggestions, rankable, searchDocuments } from "@okfmono/okf-index/search";
import { type BundleScope, configureScope } from "@okfmono/okf-index/scope";
import { tagCloud } from "@okfmono/okf-index/tags";
import { typeCounts } from "@okfmono/okf-index/type-pages";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/** The scope of a reader: the index leaves the bundles it hides out of every read. */

const HIDDEN = "okf-appendix-a";
const SEEN = "okf-acme-retail";

describe("the scope of a reader", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("scope");
    restore = setIndex(dir);
    const locations = [SEEN, HIDDEN].map((name) => ({
      name,
      directory: `local/${name}`,
      root: path.join(FIXTURES, name),
      source: "",
      location: name,
      commit: null,
      rank: 0,
    }));
    buildIndex(locations, path.join(dir, "index.sqlite"));
  });
  afterEach(() => configureScope(null));
  afterAll(() => {
    restore();
    cleanUp();
  });

  // The same function for the whole reader, as an application gives it.
  const hide: BundleScope = (b) => b.directory !== `local/${HIDDEN}`;

  it("sees every bundle without a provider, and with a provider that answers null", () => {
    expect(
      listBundles()
        .map((b) => b.slug)
        .sort(),
    ).toEqual([SEEN, HIDDEN].sort());
    configureScope(() => null);
    expect(listBundles()).toHaveLength(2);
    expect(hiddenBundles()).toEqual([]);
  });

  it("leaves a hidden bundle out of the list, and finds it no longer by its slug", () => {
    configureScope(() => hide);
    expect(listBundles().map((b) => b.slug)).toEqual([SEEN]);
    expect(getBundle(HIDDEN)).toBeNull();
    expect(getBundle(SEEN)).not.toBeNull();
    expect(bundleVisible(HIDDEN)).toBe(false);
    expect(bundleVisible(SEEN)).toBe(true);
    expect(hiddenBundles()).toEqual([{ slug: HIDDEN, directory: `local/${HIDDEN}` }]);
    expect(bundleIdentity(HIDDEN)).toBeNull();
  });

  it("leaves its pages, outline, files and findings out", () => {
    configureScope(() => null);
    const page = listPages(HIDDEN)[0];
    expect(page).toBeDefined();
    expect(outline(HIDDEN).length).toBeGreaterThan(0);
    const media = listMedia(HIDDEN).length;
    const findings = listFindings().filter((f) => f.bundle === HIDDEN).length;
    configureScope(() => hide);
    expect(listPages(HIDDEN)).toEqual([]);
    expect(getPage(HIDDEN, page.pageId)).toBeNull();
    expect(outline(HIDDEN)).toEqual([]);
    expect(listMedia(HIDDEN)).toEqual([]);
    expect(listFindings().filter((f) => f.bundle === HIDDEN)).toEqual([]);
    // The fixture has files or findings to leave out.
    expect(media + findings).toBeGreaterThan(0);
    expect(listPages(SEEN).length).toBeGreaterThan(0);
  });

  it("finds nothing of it in the search, the suggestions, the tags and the types", () => {
    const words = (title: string) => title.split(/\s+/)[0];
    configureScope(() => null);
    const title = listPages(HIDDEN).find((p) => p.title.length > 3)!.title;
    const before = search(words(title))!;
    expect(before.hits.some((h) => h.bundle === HIDDEN)).toBe(true);
    const tagsBefore = tagCloud()!.reduce((n, t) => n + t.count, 0);
    const typesBefore = typeCounts()!.reduce((n, t) => n + t.count, 0);

    configureScope(() => hide);
    const after = search(words(title))!;
    expect(after.hits.some((h) => h.bundle === HIDDEN)).toBe(false);
    expect(after.bundles.some((b) => b.value === HIDDEN)).toBe(false);
    expect(suggestions(words(title))!.some((s) => s.context === getBundle(HIDDEN)?.title)).toBe(
      false,
    );
    expect(tagCloud()!.reduce((n, t) => n + t.count, 0)).toBeLessThanOrEqual(tagsBefore);
    expect(typeCounts()!.reduce((n, t) => n + t.count, 0)).toBeLessThan(typesBefore);
  });

  it("corrects a word only to one on a page the reader sees", () => {
    // A word that stands in the hidden bundle alone, with two letters swapped.
    const texts = (bundle: string) =>
      searchDocuments()
        .filter((d) => d.bundle === bundle)
        .map((d) => `${d.title} ${d.text}`)
        .join(" ")
        .toLowerCase();
    const seen = texts(SEEN);
    const word = texts(HIDDEN)
      .match(/\b[a-z]{7}\b/g)!
      .find((w) => w[2] !== w[3] && !seen.includes(w.slice(0, 4)))!;
    const slip = word.slice(0, 2) + word[3] + word[2] + word.slice(4);
    const ask = () => search(slip, {}, 50, 0, new Date(), { correct: true })!;
    configureScope(() => null);
    expect(ask().corrected).toEqual([{ from: slip, to: word }]);
    configureScope(() => hide);
    expect(ask().corrected.map((c) => c.to)).not.toContain(word);
    expect(ask().hits.some((h) => h.bundle === HIDDEN)).toBe(false);
    // A ranking by meaning opens no way around it either.
    const page = searchDocuments().find((d) => d.bundle === HIDDEN)!;
    const close = [{ bundle: HIDDEN, pageId: page.pageId, start: 0 }];
    expect(search("zzzabsent", {}, 50, 0, new Date(), { close })!.total).toBe(0);
    expect(rankable({})(HIDDEN, page.pageId)).toBe(false);
  });

  it("asks the provider at every read, so that another reader sees another library", () => {
    let reader: BundleScope | null = hide;
    configureScope(() => reader);
    expect(listBundles()).toHaveLength(1);
    reader = null;
    expect(listBundles()).toHaveLength(2);
  });

  it("hides a bundle whose scope fails", () => {
    const failing: BundleScope = (b) => {
      if (b.slug === HIDDEN) throw new Error("no");
      return true;
    };
    configureScope(() => failing);
    expect(listBundles().map((b) => b.slug)).toEqual([SEEN]);
  });
});
