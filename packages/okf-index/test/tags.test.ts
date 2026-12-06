import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { cloudStep, normalizeTag, pagesWithTag, tagCloud } from "@okfmono/okf-index/tags";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/** The tag cloud and the pages of a tag, from the tags in the front matter. */

describe("a tag", () => {
  it("is trimmed, lowercase, with single spaces", () => {
    expect(normalizeTag("  Headline   Metric ")).toBe("headline metric");
    expect(normalizeTag("Finance")).toBe("finance");
  });

  it("gets a step from 1 to 5 by its count, logarithmically", () => {
    expect(cloudStep(1, 1, 100)).toBe(1);
    expect(cloudStep(100, 1, 100)).toBe(5);
    expect(cloudStep(10, 1, 100)).toBe(3);
    expect(cloudStep(4, 4, 4)).toBe(3);
  });
});

describe("without an index", () => {
  it("there is no cloud and no page", () => {
    const restore = setIndex(tempDir("tags-none"));
    expect(tagCloud()).toBeNull();
    expect(pagesWithTag("finance")).toBeNull();
    restore();
  });
});

describe("from the index of the fixtures", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("tags");
    restore = setIndex(dir);
    const locations = ["okf-acme-retail", "okf-appendix-a"].map((name) => ({
      name,
      directory: name,
      root: path.join(FIXTURES, name),
      source: "",
      location: name,
      commit: null,
      rank: 0,
    }));
    buildIndex(locations, path.join(dir, "index.sqlite"));
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("counts the pages of every tag of a bundle, sorted by tag", () => {
    const cloud = tagCloud({ bundle: "okf-acme-retail" })!;
    expect(cloud.find((c) => c.tag === "finance")?.count).toBe(7);
    expect(cloud.map((c) => c.tag)).toEqual(
      [...cloud.map((c) => c.tag)].sort((a, b) => a.localeCompare(b, "en")),
    );
    for (const c of cloud) expect(c.count).toBeGreaterThan(0);
  });

  it("counts across bundles unless a filter names them", () => {
    const all = tagCloud()!;
    const one = tagCloud({ bundle: "okf-acme-retail" })!;
    const total = (list: typeof all) => list.reduce((s, c) => s + c.count, 0);
    expect(total(all)).toBeGreaterThan(total(one));
    expect(all.find((c) => c.tag === "finance")?.count).toBe(10);
    expect(tagCloud({ bundles: new Set(["okf-acme-retail"]) })).toEqual(one);
    expect(tagCloud({ bundles: new Set() })).toEqual([]);
  });

  it("lists the pages of a tag by title, with address and markers", () => {
    const pages = pagesWithTag("Finance", { bundle: "okf-acme-retail" })!;
    expect(pages).toHaveLength(7);
    const titles = pages.map((p) => p.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "en")));
    for (const p of pages) {
      expect(p.bundle).toBe("okf-acme-retail");
      expect(p.href).toMatch(/^\/read\/okf-acme-retail\//);
      expect(p.markers).toBeDefined();
    }
    expect(pagesWithTag("no-such-tag")).toEqual([]);
  });
});
