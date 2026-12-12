import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { recentPages } from "@okfmono/okf-index/recent";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/** The pages by their last change. */

describe("without an index", () => {
  it("there are no recent pages", () => {
    const restore = setIndex(tempDir("recent-none"));
    expect(recentPages()).toBeNull();
    restore();
  });
});

describe("from the index of the fixtures", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("recent");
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

  it("come the latest first, with a last change only", () => {
    const pages = recentPages({ bundle: "okf-acme-retail" }, 100)!;
    const instants = pages.map((p) => p.lastChanged!);
    expect(instants.length).toBeGreaterThan(3);
    expect([...instants].sort().reverse()).toEqual(instants);
    expect(pages.at(-1)!.route).toBe("metrics/gross-margin-legacy");
  });

  it("keep to the filter, the limit and since", () => {
    expect(recentPages({ bundles: new Set(["okf-acme-retail"]) }, 100)!.length).toBe(
      recentPages({ bundle: "okf-acme-retail" }, 100)!.length,
    );
    expect(recentPages({}, 2)).toHaveLength(2);
    const since = recentPages({ bundle: "okf-acme-retail" }, 100, "2026-02-01")!;
    expect(since.map((p) => p.route)).toContain("policies/margin-standard");
    expect(since.map((p) => p.route)).not.toContain("policies/revenue-recognition");
  });
});
