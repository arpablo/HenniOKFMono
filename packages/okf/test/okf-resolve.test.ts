import { describe, expect, it } from "vitest";
import { type BundleFiles, decideLink, resolve, toPathField } from "@okfmono/okf/resolve";

/**
 * The one resolver for links and path fields (§6, §6.2, §11.2). The rule
 * numbers are those of the page "Consumer rules" of the knowledge bundle
 * (`knowledge/reference/consumer-rules.md`).
 */

const files = (legacy = false): BundleFiles => ({
  pages: new Set([
    "index.md",
    "setup/index.md",
    "setup/mounting.md",
    "setup/my page.md",
    "metrics/revenue.md",
    "Notes.md",
  ]),
  assets: new Set(["images/a.png", "attesters/check.py", "data.bin"]),
  dirs: new Set(["", "setup", "metrics", "images", "attesters", "empty"]),
  legacy,
});

describe("resolution (§6)", () => {
  it("rule 48: a value with a scheme is an absolute URL; other schemes render as text", () => {
    expect(resolve("index.md", "https://okf.md/x", files())).toMatchObject({
      kind: "url",
      scheme: "https",
    });
    expect(resolve("index.md", "//example.org/x", files())).toMatchObject({
      kind: "url",
      scheme: null,
    });
    for (const [value, render] of [
      ["https://okf.md", "external"],
      ["mailto:a@example.org", "external"],
      ["javascript:alert(1)", "text"],
      ["data:text/html,x", "text"],
      ["ftp://example.org/x", "text"],
      ["bigquery://project/x", "text"],
    ] as const) {
      expect(decideLink(resolve("index.md", value, files()), value).render, value).toBe(render);
    }
    const h = resolve("index.md", "okf-bundle:other-bundle/setup/mounting#step-2", files());
    expect(h).toMatchObject({
      kind: "bundle-link",
      bundle: "other-bundle",
      path: "setup/mounting",
      fragment: "step-2",
    });
  });

  it("rule 49: a leading / resolves from the bundle root", () => {
    expect(resolve("setup/mounting.md", "/metrics/revenue.md", files())).toMatchObject({
      kind: "page",
      file: "metrics/revenue.md",
    });
    expect(resolve("setup/mounting.md", "/", files())).toMatchObject({
      kind: "page",
      file: "index.md",
    });
  });

  it("rule 50: any other value resolves from the directory of the file", () => {
    expect(resolve("setup/index.md", "mounting.md", files())).toMatchObject({
      kind: "page",
      file: "setup/mounting.md",
    });
    expect(resolve("setup/mounting.md", "../metrics/revenue.md#total", files())).toMatchObject({
      kind: "page",
      file: "metrics/revenue.md",
      fragment: "total",
    });
    expect(resolve("index.md", "setup/", files())).toMatchObject({
      kind: "page",
      file: "setup/index.md",
    });
    expect(resolve("index.md", "setup", files())).toMatchObject({
      kind: "page",
      file: "setup/index.md",
    });
    expect(resolve("index.md", "empty/", files())).toMatchObject({
      kind: "directory",
      dir: "empty",
    });
    expect(resolve("index.md", "images/a.png", files())).toMatchObject({
      kind: "asset",
      file: "images/a.png",
    });
    expect(resolve("setup/mounting.md", "#step", files())).toMatchObject({
      kind: "anchor",
      fragment: "step",
    });
  });

  it("rule 51: both in-bundle forms resolve, for links and for path fields", () => {
    for (const value of ["/attesters/check.py", "../attesters/check.py"]) {
      const r = resolve("metrics/revenue.md", value, files(), { pathField: true });
      expect(toPathField(value, r, (f) => `id:${f}`)).toMatchObject({
        state: "asset",
        file: "attesters/check.py",
      });
    }
  });

  it("rule 52: a value outside the bundle root is external and never read", () => {
    expect(resolve("index.md", "../other/x.md", files())).toMatchObject({ kind: "external" });
    expect(resolve("setup/mounting.md", "/../../etc/passwd", files())).toMatchObject({
      kind: "external",
    });
    expect(decideLink(resolve("index.md", "../x.md", files()), "../x.md")).toMatchObject({
      render: "text",
      reason: "outside",
    });
  });

  it("rule 53: percent-encoding is decoded once, the query dropped", () => {
    expect(resolve("setup/index.md", "my%20page.md?x=1#a", files())).toMatchObject({
      kind: "page",
      file: "setup/my page.md",
      fragment: "a",
    });
    expect(resolve("index.md", "setup/my%2520page.md", files())).toMatchObject({
      kind: "unresolved",
    });
    expect(resolve("index.md", "%E0%A4%A", files())).toMatchObject({ kind: "unresolved" });
  });

  it("rule 54: paths are case-sensitive", () => {
    expect(resolve("index.md", "notes.md", files())).toMatchObject({ kind: "unresolved" });
    expect(resolve("index.md", "Notes.md", files())).toMatchObject({ kind: "page" });
  });

  it("rule 9: a path into a name starting with a dot is not part of the bundle", () => {
    expect(resolve("index.md", ".git/config", files())).toMatchObject({ kind: "hidden" });
    expect(resolve("index.md", "setup/.secret.md", files())).toMatchObject({ kind: "hidden" });
    expect(decideLink(resolve("index.md", ".env", files()), ".env")).toMatchObject({
      reason: "hidden",
    });
  });

  it("rule 57: a broken link is accepted, rendered as text, not as a link", () => {
    expect(decideLink(resolve("index.md", "not-yet.md", files()), "not-yet.md")).toEqual({
      render: "text",
      reason: "broken",
      target: "not-yet.md",
    });
  });

  it("rule 58: path fields resolve by the same rule; a file of an unserved type is no medium", () => {
    expect(decideLink(resolve("index.md", "data.bin", files()), "data.bin")).toMatchObject({
      render: "text",
      reason: "type",
    });
    expect(decideLink(resolve("index.md", "attesters/check.py", files()), "x")).toMatchObject({
      render: "media",
      file: "attesters/check.py",
    });
  });

  it("rule 59: the root fallback applies only to bare path fields of a legacy bundle", () => {
    const value = "metrics/revenue.md";
    // From setup/, the bare path would be setup/metrics/revenue.md.
    expect(resolve("setup/mounting.md", value, files(true), { pathField: true })).toMatchObject(
      {
        kind: "page",
        file: "metrics/revenue.md",
        fallback: true,
      },
    );
    expect(resolve("setup/mounting.md", value, files(false), { pathField: true }).kind).toBe(
      "unresolved",
    );
    // Not for links.
    expect(resolve("setup/mounting.md", value, files(true)).kind).toBe("unresolved");
  });
});
