import { describe, expect, it } from "vitest";
import {
  checkSource,
  isStored,
  layoutOf,
  parseSourceList,
  pathFieldOf,
  placeOf,
  tokenFromEnvironment,
  tokenVariableOf,
  withPlace,
} from "@okfmono/okf-sources/source";

/** The list of sources: the kinds, the layouts, the rules for addresses, refs, paths and tokens. */

const ok = (input: unknown) => {
  const r = checkSource(input);
  if (!r.ok) throw new Error(r.reason);
  return r.source;
};
const reason = (input: unknown, options = {}) => {
  const r = checkSource(input, options);
  return r.ok ? null : r.reason;
};

describe("checking a source", () => {
  it("knows a directory, a zip file and a Git repository, each with its fields", () => {
    expect(
      ok({ id: "local", kind: "directory", directory: "bundles", layout: "collection" }),
    ).toEqual({ id: "local", kind: "directory", directory: "bundles", layout: "collection" });
    expect(ok({ id: "upload", kind: "zip", file: "in/retail.zip" })).toEqual({
      id: "upload",
      kind: "zip",
      file: "in/retail.zip",
    });
    expect(
      ok({
        id: "examples",
        kind: "git",
        url: "https://example.org/owner/bundles.git",
        ref: "main",
        path: "/okf/",
        layout: "bundle",
        tokenVariable: "OKF_SOURCE_EXAMPLES",
      }),
    ).toEqual({
      id: "examples",
      kind: "git",
      url: "https://example.org/owner/bundles.git",
      ref: "main",
      path: "okf",
      layout: "bundle",
      tokenVariable: "OKF_SOURCE_EXAMPLES",
    });
    // Empty optional fields count as absent.
    expect(
      ok({
        id: "g",
        kind: "git",
        url: "https://example.org/r.git",
        ref: " ",
        layout: "bundle",
      }),
    ).toEqual({ id: "g", kind: "git", url: "https://example.org/r.git", layout: "bundle" });
  });

  it("a zip file holds one bundle; directories and repositories name their layout", () => {
    expect(layoutOf(ok({ id: "z", kind: "zip", file: "a.zip" }))).toBe("bundle");
    expect(reason({ id: "d", kind: "directory", directory: "x" })).toMatch(/^layout/);
    expect(reason({ id: "d", kind: "directory", directory: "x", layout: "many" })).toMatch(
      /^layout/,
    );
    expect(reason({ id: "z", kind: "zip", file: "a.zip", layout: "bundle" })).toMatch(
      /^layout: no field/,
    );
  });

  it("refuses ids, kinds, addresses, refs, paths and token variables that break the rules", () => {
    const git = { id: "g", kind: "git", url: "https://example.org/r.git", layout: "bundle" };
    expect(reason({ ...git, id: "Big" })).toMatch(/^id/);
    expect(reason({ ...git, kind: "svn" })).toMatch(/^kind/);
    for (const url of [
      "ssh://example.org/r.git",
      "file:///tmp/r",
      "https://user:secret@example.org/r.git",
      "https://example.org/r.git?token=x",
      "not an address",
    ]) {
      expect(reason({ ...git, url }), url).toMatch(/^url/);
    }
    for (const ref of ["-x", "a..b", "main/", "x.lock"]) {
      expect(reason({ ...git, ref }), ref).toMatch(/^ref/);
    }
    for (const p of ["a/../b", "a/./b", "-x", "a\\b"]) {
      expect(reason({ ...git, path: p }), p).toMatch(/^path/);
    }
    expect(reason({ ...git, tokenVariable: "HOME" })).toMatch(/^tokenVariable/);
    expect(reason({ ...git, tokenVariable: "APP_SOURCE_X" })).toMatch(/^tokenVariable/);
    expect(
      reason({ ...git, tokenVariable: "APP_SOURCE_X" }, { tokenPrefix: "APP_SOURCE_" }),
    ).toBeNull();
    expect(reason({ ...git, url: "file:///tmp/r" }, { schemes: ["file:"] })).toBeNull();
    expect(reason({ ...git, token: "x" })).toMatch(/^token: no field/);
  });
});

describe("the list of sources", () => {
  it("reads the valid entries and names the faulty ones", () => {
    const list = parseSourceList(
      JSON.stringify({
        extra: 1,
        sources: [
          { id: "a", kind: "directory", directory: "bundles", layout: "bundle" },
          { id: "a", kind: "zip", file: "a.zip" },
          { id: "b", kind: "git", url: "ssh://x/y", layout: "bundle" },
          { kind: "zip", file: "c.zip" },
        ],
      }),
    );
    expect(list.sources.map((s) => s.id)).toEqual(["a"]);
    expect(list.errors).toEqual([
      "The list of sources has the unknown field extra.",
      'The id "a" stands more than once in the list.',
      expect.stringMatching(/^The source "b" is invalid \(url/),
      expect.stringMatching(/^The source no\. 4 is invalid \(id/),
    ]);
    expect(parseSourceList("{").errors).toEqual(["The list of sources is not JSON."]);
    expect(parseSourceList("[]").errors).toEqual([
      'The list of sources needs the list "sources".',
    ]);
  });

  it("takes a token only from a variable with the prefix, and only for Git", () => {
    const git = ok({
      id: "g",
      kind: "git",
      url: "https://example.org/r.git",
      layout: "bundle",
      tokenVariable: "OKF_SOURCE_G",
    });
    expect(tokenFromEnvironment(git, { OKF_SOURCE_G: " t " })).toBe("t");
    expect(tokenFromEnvironment(git, {})).toBeNull();
    expect(tokenFromEnvironment(git, { OKF_SOURCE_G: "t" }, "APP_")).toBeNull();
    expect(tokenFromEnvironment(ok({ id: "z", kind: "zip", file: "a.zip" }), {})).toBeNull();
  });
});

describe("what an application asks of a source", () => {
  const directory = ok({ id: "d", kind: "directory", directory: "/in/a", layout: "bundle" });
  const zip = ok({ id: "z", kind: "zip", file: "/in/a.zip" });
  const git = ok({
    id: "g",
    kind: "git",
    url: "https://example.org/r.git",
    layout: "collection",
    tokenVariable: "OKF_SOURCE_G",
  });

  it("where it lies, and whether that is a path on the computer", () => {
    expect([directory, zip, git].map(placeOf)).toEqual([
      { field: "directory", value: "/in/a", local: true },
      { field: "file", value: "/in/a.zip", local: true },
      { field: "url", value: "https://example.org/r.git", local: false },
    ]);
    expect(withPlace(zip, "a.zip")).toEqual({ id: "z", kind: "zip", file: "a.zip" });
    expect(["directory", "zip", "git", "svn", 7, undefined].map(pathFieldOf)).toEqual([
      "directory",
      "file",
      null,
      null,
      null,
      null,
    ]);
  });

  it("whether its states are stored, and the name of its token variable", () => {
    expect([directory, zip, git].map(isStored)).toEqual([false, true, true]);
    expect([directory, zip, git].map(tokenVariableOf)).toEqual([null, null, "OKF_SOURCE_G"]);
  });
});
