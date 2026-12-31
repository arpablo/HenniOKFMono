import { describe, expect, it } from "vitest";
import {
  type CoverageConcept,
  coverageGaps,
  coverageOf,
  percentOf,
} from "@okfmono/okf/coverage";
import type { BundleFiles } from "@okfmono/okf/resolve";
import { normalizeConcept } from "@okfmono/okf/metadata";

const now = new Date("2026-12-31T12:00:00Z");
const FILES: BundleFiles = {
  pages: new Set(["a.md"]),
  assets: new Set(),
  dirs: new Set([""]),
  legacy: false,
};

/** A concept as the reading core reads its front matter. */
function concept(frontMatter: Record<string, unknown>, file = "a.md"): CoverageConcept {
  const data = { type: "Guide", ...frontMatter };
  const { meta } = normalizeConcept(data, {
    file,
    files: FILES,
    pageIdOf: (f) => f,
    legacy: false,
  });
  return { ...meta, file, frontMatter: data };
}

const described = {
  title: "A",
  description: "About A.",
  generated: { by: "writer/1", at: "2026-12-01T09:00:00Z" },
};
const review = (at: string, by = "human:ann") => ({ verified: [{ by, at }] });
const sources = [{ resource: "https://example.org/a" }];

describe("the coverage of a bundle", () => {
  it("finds no gap in a concept that states everything", () => {
    const c = concept({ ...described, ...review("2026-12-02T09:00:00Z"), sources });
    expect(coverageGaps(c, now)).toEqual([]);
  });

  it("names every key that is absent, empty ones as well", () => {
    expect(coverageGaps(concept({ title: " ", description: null, sources: [] }), now)).toEqual([
      "title",
      "description",
      "author",
      "date",
      "no-review",
      "no-source",
    ]);
  });

  it("counts a review by a process, but none from before the last change", () => {
    const gaps = (over: object) =>
      coverageGaps(concept({ ...described, sources, ...over }), now);
    expect(gaps(review("2026-12-02T09:00:00Z", "process:nightly"))).toEqual([]);
    expect(gaps(review("2026-11-02T09:00:00Z"))).toEqual(["review-outdated"]);
    // An event without a date does not count at all.
    expect(gaps({ verified: [{ by: "human:ann" }] })).toEqual(["no-review"]);
  });

  it("has a review date open a gap only once it has passed", () => {
    const at = (stale_after: string) =>
      coverageGaps(
        concept({ ...described, ...review("2026-12-02T09:00:00Z"), sources, stale_after }),
        now,
      );
    expect(at("2027-01-01T00:00:00Z")).toEqual([]);
    expect(at("2026-12-31T00:00:00Z")).toEqual(["review-due"]);
    expect(at("soon")).toEqual(["review-due"]);
  });

  it("asks for no key OKF does not define, nor for a status", () => {
    const c = concept({ ...described, ...review("2026-12-02T09:00:00Z"), sources });
    expect(c.status.raw).toBeNull();
    expect(coverageOf([c], now).parts.map((p) => p.complete)).toEqual([1, 1, 1]);
  });

  it("counts per part and leaves deprecated concepts out", () => {
    const coverage = coverageOf(
      [
        concept({ ...described, sources }, "b.md"),
        concept({ ...described }, "a.md"),
        concept({ status: "deprecated" }, "old.md"),
      ],
      now,
    );
    expect(coverage).toEqual({
      concepts: 2,
      deprecated: 1,
      parts: [
        { part: "described", complete: 2, gaps: [] },
        {
          part: "reviewed",
          complete: 0,
          gaps: [{ gap: "no-review", files: ["a.md", "b.md"] }],
        },
        { part: "sourced", complete: 1, gaps: [{ gap: "no-source", files: ["a.md"] }] },
      ],
    });
  });

  it("rounds down, so that 100 percent means every concept", () => {
    expect(percentOf(199, 200)).toBe(99);
    expect(percentOf(200, 200)).toBe(100);
    expect(percentOf(0, 0)).toBe(0);
  });
});
