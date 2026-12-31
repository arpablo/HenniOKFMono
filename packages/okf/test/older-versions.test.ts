import { describe, expect, it } from "vitest";
import { type OlderPage, olderNotes, olderVersionsFor } from "@okfmono/okf/older-versions";

const at = "2026-12-01T09:00:00Z";
const page = (file: string, frontMatter: Record<string, unknown>): OlderPage => ({
  file,
  concept: true,
  frontMatter: { type: "Guide", ...frontMatter },
});
const notes = (over: Partial<Parameters<typeof olderNotes>[0]>) =>
  olderNotes({ okfVersion: "0.3", root: null, pages: [], findings: [], ...over });
const brief = (list: ReturnType<typeof olderNotes>) =>
  list.map((n) => [n.version, n.code, n.keys.join(), n.files.join()]);

describe("a bundle held against OKF 0.1 and 0.2", () => {
  it("has no note when it uses only what both know", () => {
    expect(
      notes({ root: { okf_version: "0.3" }, pages: [page("a.md", { title: "A", tags: [] })] }),
    ).toEqual([]);
  });

  it("breaks a rule of both with more keys in the root index and with a file without type", () => {
    const list = notes({
      root: { okf_version: "0.3", title: "T", license: "MIT" },
      findings: [
        { code: "not-a-concept", file: "b.md" },
        { code: "not-a-concept", file: "a.md" },
        { code: "link-broken", file: "c.md" },
      ],
    });
    expect(brief(list)).toEqual([
      ["0.2", "root-keys", "title,license", "index.md"],
      ["0.2", "no-concept", "", "a.md,b.md"],
      ["0.1", "root-keys", "title,license", "index.md"],
      ["0.1", "no-concept", "", "a.md,b.md"],
    ]);
    expect(list.every((n) => n.breaks)).toBe(true);
  });

  it("names timestamps and reviews for 0.2 only, each file once", () => {
    expect(
      brief(
        notes({
          findings: [
            { code: "timestamp-date-only", file: "a.md" },
            { code: "timestamp-date-only", file: "a.md" },
            { code: "verification-outdated", file: "b.md" },
          ],
        }),
      ),
    ).toEqual([
      ["0.2", "date-only", "", "a.md"],
      ["0.2", "earlier-review", "verified", "b.md"],
    ]);
  });

  it("names the keys a version does not know, and the date 0.1 cannot read", () => {
    const pages = [
      page("a.md", { generated: { by: "human:ada", at }, sources: [] }),
      page("b.md", { generated: { by: "human:ada", at }, timestamp: at }),
      page("c.md", { status: "deprecated", superseded_by: "a.md" }),
      { file: "index.md", concept: false, frontMatter: { status: "draft" } },
    ];
    expect(brief(notes({ pages }))).toEqual([
      ["0.2", "later-keys", "superseded_by", "c.md"],
      ["0.1", "last-change", "generated.at", "a.md"],
      ["0.1", "later-keys", "generated,status,superseded_by", "a.md,b.md,c.md"],
    ]);
  });

  it("is not held against a version later than its own", () => {
    expect(olderVersionsFor("0.1")).toEqual(["0.1"]);
    for (const declared of ["0.2", "0.3", "0.9", null]) {
      expect(olderVersionsFor(declared)).toEqual(["0.2", "0.1"]);
    }
    // Nor against the version its findings are about already.
    expect(olderVersionsFor("0.2", "0.2")).toEqual(["0.1"]);
    expect(olderVersionsFor("0.1", "0.1")).toEqual([]);
    expect(brief(notes({ okfVersion: "0.1", root: { title: "T" } }))).toEqual([
      ["0.1", "root-keys", "title", "index.md"],
    ]);
  });
});
