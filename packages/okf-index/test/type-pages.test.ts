import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { conceptsOfType, typeCounts } from "@okfmono/okf-index/type-pages";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/** The concepts of one type, in one bundle, in a set of bundles or in all. */

describe("without an index", () => {
  it("there is no list", () => {
    const restore = setIndex(tempDir("types-none"));
    expect(conceptsOfType("Metric")).toBeNull();
    expect(typeCounts()).toBeNull();
    restore();
  });
});

describe("from the index of the fixtures", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("types");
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

  it("lists the concepts of a type in one bundle, by title", () => {
    const pages = conceptsOfType("Metric", { bundle: "okf-acme-retail" })!;
    expect(pages).toHaveLength(3);
    const titles = pages.map((p) => p.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "en")));
    for (const p of pages) {
      expect(p.bundle).toBe("okf-acme-retail");
      expect(p.type).toBe("Metric");
      expect(p.href).toMatch(/^\/read\/okf-acme-retail\//);
    }
  });

  it("lists them in every bundle unless a filter names one", () => {
    expect(conceptsOfType("Metric")).toHaveLength(4);
    expect(conceptsOfType("Metric", { bundles: new Set(["okf-appendix-a"]) })).toHaveLength(1);
    expect(conceptsOfType("metric")).toEqual([]);
    expect(conceptsOfType("No such type")).toEqual([]);
  });

  it("counts the concepts of each type, by name, in one bundle or in all", () => {
    const all = typeCounts()!;
    expect(all.map((c) => c.type)).toEqual(
      [...all.map((c) => c.type)].sort((a, b) => a.localeCompare(b, "en")),
    );
    expect(all.find((c) => c.type === "Metric")?.count).toBe(4);
    const one = typeCounts({ bundle: "okf-acme-retail" })!;
    expect(one.find((c) => c.type === "Metric")?.count).toBe(3);
    const total = (list: { count: number }[]) => list.reduce((n, c) => n + c.count, 0);
    expect(total(one)).toBeLessThan(total(all));
    for (const c of one)
      expect(conceptsOfType(c.type, { bundle: "okf-acme-retail" })).toHaveLength(c.count);
    expect(typeCounts({ bundles: new Set() })).toEqual([]);
  });
});
