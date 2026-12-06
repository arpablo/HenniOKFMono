import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conformance } from "@okfmono/okf/findings";
import { findBundles, pageIdOf, readBundle, routeOf } from "@okfmono/okf/bundle";
import { parseWarning } from "@okfmono/okf/warning-block";
import {
  CASE_SENSITIVE,
  cleanUp,
  makeBundle,
  tempDir,
  writeFiles,
} from "../../../test-support/helpers";

/**
 * Reading a bundle: recognition, kinds of files, outline, links, the graph,
 * log and index files, warning blocks. The rule numbers are
 * those of the page "Consumer rules" of the knowledge bundle (`knowledge/reference/consumer-rules.md`).
 */

afterEach(() => cleanUp());

const ROOT = '---\nokf_version: "0.3"\ntitle: Test\n---\n\n# Test\n';
const concept = (type: string, rest = "", body = "") =>
  `---\ntype: ${type}\n${rest}---\n\n${body}`;

const read = (files: Record<string, string | Buffer>) =>
  readBundle(makeBundle(files), "bundle");
const codes = (b: ReturnType<typeof readBundle>) => b.findings.map((f) => f.code);
const page = (b: ReturnType<typeof readBundle>, file: string) =>
  b.pages.find((p) => p.file === file)!;

describe("recognition (§2, §3, §8.1)", () => {
  it("rule 2: a directory with a root index.md is one bundle, else every subdirectory with Markdown", () => {
    const single = writeFiles(tempDir("single"), { "index.md": ROOT, "a/b.md": concept("A") });
    expect(findBundles(single).map((b) => b.name)).toHaveLength(1);
    const many = writeFiles(tempDir("many"), {
      "one/index.md": ROOT,
      "two/page.md": concept("A"),
      "three/image.png": "x",
      ".hidden/index.md": ROOT,
      "README.md": "# Not a bundle\n",
    });
    expect(findBundles(many).map((b) => b.name)).toEqual(["one", "two"]);
  });

  it("rule 72, rule 88: without root index.md the bundle is read, with two warnings", () => {
    const b = read({ "page.md": concept("A") });
    expect(b.hasRootIndex).toBe(false);
    expect(codes(b)).toEqual(expect.arrayContaining(["index-missing", "okf-version-missing"]));
    expect(b.pages).toHaveLength(1);
    expect(b.title).toBe("bundle");
  });

  it("rule 92: an unknown version is read best effort as 0.3, with an info", () => {
    const b = read({
      "index.md": '---\nokf_version: "0.9"\n---\n',
      "a.md": concept("A", "timestamp: 2026-01-01\n"),
    });
    expect(b.meta).toMatchObject({ okfVersion: "0.9", versionKnown: false, legacy: false });
    expect(codes(b)).toEqual(expect.arrayContaining(["okf-version-unknown", "legacy-key"]));
    const unquoted = read({ "index.md": "---\nokf_version: 0.3\n---\n" });
    expect(unquoted.meta.okfVersion).toBe("0.3");
    expect(codes(unquoted)).toContain("value-unquoted");
  });

  it("rule 9, rule 10: dot names and symlinks inside are not part of the bundle", () => {
    const dir = makeBundle({
      "index.md": ROOT,
      ".git/HEAD": "ref",
      ".secret.md": concept("A"),
      "docs/.draft.md": concept("A"),
      "images/a.png": "x",
    });
    const outside = writeFiles(tempDir("outside"), { "x.md": concept("A"), "y.png": "y" });
    fs.symlinkSync(path.join(outside, "x.md"), path.join(dir, "linked.md"));
    fs.symlinkSync(outside, path.join(dir, "linkeddir"), "dir");
    const b = readBundle(dir, "bundle");
    expect(b.pages.map((p) => p.file)).toEqual(["index.md"]);
    expect(b.media.map((m) => m.path)).toEqual(["images/a.png"]);
  });

  it("bundle-size: a Markdown file over 2 MB is not read", () => {
    const b = read({
      "index.md": ROOT,
      "big.md": concept("A", "", "x".repeat(2 * 1024 * 1024 + 1)),
    });
    expect(b.pages.map((p) => p.file)).toEqual(["index.md"]);
    expect(codes(b)).toContain("bundle-size");
  });

  it.skipIf(!CASE_SENSITIVE)(
    "rule 54: two paths that differ only by case give path-case-clash",
    () => {
      const b = read({ "index.md": ROOT, "Setup.md": concept("A"), "setup.md": concept("A") });
      expect(codes(b)).toContain("path-case-clash");
    },
  );
});

describe("kinds of files (§3.1, §3.2)", () => {
  it("rule 4: index.md and log.md are never concepts, whatever their front matter", () => {
    const b = read({
      "index.md": '---\nokf_version: "0.3"\ntype: Metric\n---\n',
      "log.md": "# Log\n\n## 2026-01-02\n\n- x\n",
      "sub/index.md": "# Sub\n",
      // Beside index.md only where the file system tells the two apart.
      ...(CASE_SENSITIVE ? { "INDEX.md": concept("A") } : {}),
    });
    expect(page(b, "index.md").kind).toBe("index");
    expect(page(b, "log.md").kind).toBe("log");
    expect(page(b, "sub/index.md").kind).toBe("index");
    // Reserved names are matched exactly.
    if (CASE_SENSITIVE) expect(page(b, "INDEX.md").kind).toBe("concept");
  });

  it("rule 6, rule 7: a concept has front matter with a non-empty type; others are pages with a warning", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": concept("Metric"),
      "README.md": "# Read me\n",
      "notype.md": "---\ntitle: No type\n---\n",
      "broken.md": "---\ntype: [x\n---\n",
    });
    expect(page(b, "a.md")).toMatchObject({ kind: "concept", meta: { type: "Metric" } });
    for (const f of ["README.md", "notype.md", "broken.md"]) {
      expect(page(b, f).kind, f).toBe("other");
      expect(page(b, f).meta, f).toBeNull();
    }
    expect(b.findings.filter((f) => f.code === "not-a-concept").map((f) => f.file)).toEqual([
      "README.md",
      "notype.md",
    ]);
    expect(b.findings.filter((f) => f.code === "front-matter").map((f) => f.file)).toEqual([
      "broken.md",
    ]);
  });

  it("rule 8: every other file is an asset, listed with its type or none", () => {
    const b = read({
      "index.md": ROOT,
      "images/a.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>',
      "code/check.py": "print(1)\n",
      LICENSE: "license text\n",
      "archive.zip": "PK",
    });
    expect(Object.fromEntries(b.media.map((m) => [m.path, m.type]))).toEqual({
      "images/a.svg": "image/svg+xml",
      "code/check.py": "text/plain; charset=utf-8",
      LICENSE: "text/plain; charset=utf-8",
      "archive.zip": null,
    });
    expect(b.media.find((m) => m.path === "images/a.svg")).toMatchObject({
      width: 20,
      height: 10,
    });
  });

  it("rule 19: title from front matter, else the first heading, else the file name", () => {
    const b = read({
      "index.md": "# From the heading\n",
      "a.md": concept("A", "title: From the key\n", "# Other\n"),
      "b.md": concept("A", "", "# Heading B\n"),
      "c-file.md": concept("A"),
      "sub/index.md": "No heading\n",
    });
    expect(b.title).toBe("From the heading");
    expect(page(b, "a.md").title).toBe("From the key");
    expect(page(b, "b.md").title).toBe("Heading B");
    expect(page(b, "c-file.md").title).toBe("c-file");
    expect(page(b, "sub/index.md").title).toBe("sub");
  });

  it("addresses: the file path without .md, a folder for its index.md; pageId from the path with .md", () => {
    expect(routeOf("index.md")).toBe("");
    expect(routeOf("setup/index.md")).toBe("setup");
    expect(routeOf("setup/mounting.md")).toBe("setup/mounting");
    expect(pageIdOf("setup/mounting.md")).toMatch(/^[0-9a-f]{32}$/);
    const b = read({
      "index.md": ROOT,
      "setup.md": concept("A"),
      "setup/index.md": "# Setup\n",
    });
    expect(page(b, "setup/index.md").route).toBe("setup");
    expect(page(b, "setup.md").route).toBe("setup.md");
  });
});

describe("index and log files (§8, §9)", () => {
  it("rule 66: an index.md below the root has no front matter", () => {
    const b = read({ "index.md": ROOT, "sub/index.md": "---\ntitle: X\n---\n# Sub\n" });
    expect(codes(b)).toContain("index-front-matter");
    expect(page(b, "sub/index.md").title).toBe("Sub");
  });

  it("rule 74, rule 75, rule 73: log dates YYYY-MM-DD, no front matter, newest first", () => {
    const b = read({
      "index.md": ROOT,
      "log.md":
        "---\ntitle: x\n---\n# Log\n\n## 2026-01-02\n\n## May 2026\n\n## 2026-02-30\n\n## 2026-03-01\n",
    });
    expect(codes(b)).toEqual(
      expect.arrayContaining(["log-front-matter", "log-date", "log-order"]),
    );
    expect(b.findings.filter((f) => f.code === "log-date")).toHaveLength(2);
    expect(b.findings.find((f) => f.code === "log-order")?.line).toBeGreaterThan(1);
  });

  it("rule 85: only the codes of §11.1 decide conformance", () => {
    const ok = read({
      "index.md": ROOT,
      "README.md": "# x\n",
      "a.md": concept("A", "", "[x](gone.md)"),
    });
    expect(conformance(ok.findings).conformant).toBe(true);
    const bad = read({ "index.md": ROOT, "log.md": "## yesterday\n" });
    expect(conformance(bad.findings)).toEqual({ conformant: false, errors: 1 });
  });
});

describe("outline (§8)", () => {
  it("rule 65, rule 68: order of the index links (reference-style too), the rest by title, log last", () => {
    const b = read({
      "index.md": `${ROOT}\n* [Zeta][z]\n* [Sub](sub/)\n\n[z]: zeta.md\n`,
      "alpha.md": concept("A", "title: Alpha\n"),
      "zeta.md": concept("A", "title: Zeta\n"),
      "log.md": "# Log\n",
      "beta.md": concept("A", "title: Beta\n"),
      "sub/one.md": concept("A"),
      "nodir/deep.md": concept("A"),
    });
    expect(b.outline.map((n) => [n.id, n.depth, n.file !== null])).toEqual([
      ["index.md", 0, true],
      ["zeta.md", 0, true],
      ["sub/", 0, false],
      ["sub/one.md", 1, true],
      ["alpha.md", 0, true],
      ["beta.md", 0, true],
      ["nodir/", 0, false],
      ["nodir/deep.md", 1, true],
      ["log.md", 0, true],
    ]);
  });
});

describe("links and the bundle graph (§6.1, §6.4)", () => {
  it("rule 55, rule 56, rule 61: edges from concepts to concepts, by links and path fields", () => {
    const b = read({
      "index.md": `${ROOT}\n[a](a.md)\n`,
      "a.md": concept(
        "A",
        "resource: /b.md\nsources:\n  - { resource: /c.md }\n",
        "[b](b.md) [ref][r] [[c]] `[d](d.md)` [asset](img.png) [readme](README.md)\n\n[r]: c.md\n",
      ),
      "b.md": concept("B"),
      "c.md": concept("C"),
      "d.md": concept("D"),
      "README.md": "# x\n",
      "img.png": "x",
    });
    const id = (f: string) => pageIdOf(f);
    expect(b.edges).toEqual(
      expect.arrayContaining([
        { from: id("a.md"), to: id("b.md"), kind: "link" },
        { from: id("a.md"), to: id("c.md"), kind: "link" },
        { from: id("a.md"), to: id("b.md"), kind: "resource" },
        { from: id("a.md"), to: id("c.md"), kind: "sources" },
      ]),
    );
    // The index is no concept, wikilinks and code are no links, assets and README no edges.
    expect(b.edges).toHaveLength(4);
  });

  it("rule 57, rule 48: broken links and other schemes are info findings; outside and dot paths warn", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": concept(
        "A",
        "",
        "[a](not-yet.md) [b](javascript:alert(1)) [c](../out.md) [d](.hidden/x.md) [e](data.zip) [f](https://ok.example)\n",
      ),
      "data.zip": "PK",
    });
    expect(codes(b).sort()).toEqual([
      "link-broken",
      "link-scheme",
      "media-type",
      "path-hidden",
      "path-outside",
    ]);
  });

  it("images: missing, unknown type, outside; the cover is the first image of the root index", () => {
    const b = read({
      "index.md": `${ROOT}\n![Cover](images/cover.png)\n![Missing](gone.png)\n`,
      "a.md": concept(
        "A",
        "",
        "![x](doc.pdf) ![y](../../etc.png) ![z](https://cdn.example/x.png)\n",
      ),
      "images/cover.png": "x",
      "doc.pdf": "%PDF",
    });
    expect(b.cover).toBe("images/cover.png");
    expect(codes(b).sort()).toEqual(["media-missing", "media-type", "path-outside"]);
  });

  it("rule 60: references/ gets no special treatment", () => {
    const b = read({
      "index.md": ROOT,
      "references/x.md": concept("Reference"),
      "references/y.py": "1",
    });
    expect(page(b, "references/x.md").kind).toBe("concept");
    expect(b.media.map((m) => m.path)).toEqual(["references/y.py"]);
  });
});

describe("footnote citations (§4.2, §5.1)", () => {
  it("rule 25, rule 27, rule 34: a footnote joins the source with its id as label; the data keeps the ids", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": concept(
        "A",
        "sources:\n  - { id: rev-policy, resource: https://a.example, title: Policy }\n",
        "A claim.[^rev-policy] Another.[^note] And [^Rev-Policy].\n\n[^rev-policy]: Policy\n[^note]: Just a note.\n[^Rev-Policy]: Case differs.\n",
      ),
    });
    expect(page(b, "a.md").citations).toEqual([
      { label: "rev-policy", source: "source-rev-policy" },
      { label: "note", source: null },
      { label: "Rev-Policy", source: null },
    ]);
    expect(b.findings.filter((f) => f.code === "footnote-source")).toHaveLength(2);
  });
});

describe("warning blocks", () => {
  const block = (fields: string, message = "Keep away from children.") =>
    `\`\`\`warning\n${fields}\n\n${message}\n\`\`\``;

  it("reads the English field names and the German aliases", () => {
    const en = parseWarning(
      "level: warning\nsignal: WARNING\ntitle: Small parts\nsign: a.svg\nsymbol: b.svg\nsymbol: c.svg\nstandard: iso_7010\n\nText.\n\n- Step one\n- Step two\n  continued",
    );
    expect(en).toMatchObject({
      ok: true,
      warning: {
        level: "warning",
        signal: "WARNING",
        title: "Small parts",
        sign: "a.svg",
        symbols: ["b.svg", "c.svg"],
        standard: "iso_7010",
        message: [
          { kind: "paragraph", text: "Text." },
          { kind: "list", items: ["Step one", "Step two continued"] },
        ],
      },
    });
    const de = parseWarning(
      "stufe: danger\nsignalwort: GEFAHR\ntitel: Strom\nzeichen: a.svg\nnorm: din_4844-2\n\nNicht berühren.",
    );
    expect(de).toMatchObject({
      ok: true,
      warning: { level: "danger", signal: "GEFAHR", sign: "a.svg" },
    });
    // English and German names of different fields mix.
    expect(parseWarning("level: caution\nsignalwort: VORSICHT\n\nx").ok).toBe(true);
  });

  it("is faulty with the same field in both spellings, unknown fields or values, or nothing to say", () => {
    for (const content of [
      "level: warning\nstufe: warning\nsignal: W\n\nx",
      "level: warning\nsignal: W\ncolour: red\n\nx",
      "level: severe\nsignal: W\n\nx",
      "level: warning\nsignal: W\nstandard: iso_9999\n\nx",
      "signal: W\n\nx",
      "level: warning\nsignal: W",
      `level: warning\nsignal: ${"W".repeat(41)}\n\nx`,
    ]) {
      expect(parseWarning(content).ok, content).toBe(false);
    }
  });

  it("gives warning-block for a faulty block and checks the signs as images", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": concept(
        "A",
        "",
        `${block("level: warning\nsignal: WARNING\nsign: images/alert.svg\nsymbol: images/gone.svg")}\n\n${block("level: warning\nstufe: warning\nsignal: W")}\n`,
      ),
      "images/alert.svg": "<svg/>",
    });
    expect(codes(b).sort()).toEqual(["media-missing", "warning-block"]);
    expect(b.findings.find((f) => f.code === "warning-block")?.text).toContain(
      "both spellings",
    );
  });
});

describe("further consumer rules", () => {
  it("rule 20, rule 28: a concept with only type is fully consumable; description is read", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": concept("A"),
      "b.md": concept("B", "description: One sentence.\n"),
    });
    expect(page(b, "a.md")).toMatchObject({
      kind: "concept",
      meta: { type: "A", description: null },
    });
    expect(page(b, "b.md").meta?.description).toBe("One sentence.");
    expect(b.findings).toEqual([]);
    expect(b.usesTrust).toBe(false);
  });

  it("rule 26, rule 76: Schema and Examples are ordinary headings; Computation counts only for an Attested Computation", () => {
    const body = "# Schema\n\n| a |\n| - |\n\n# Computation\n\n```sql\nSELECT 1\n```\n";
    const b = read({
      "index.md": ROOT,
      "calc.md": concept(
        "Attested Computation",
        "runtime: bigquery\nattester: { resource: /check.py }\n",
        body,
      ),
      "metric.md": concept("Metric", "runtime: bigquery\n", body),
      "check.py": "1",
    });
    expect(page(b, "calc.md").meta?.contract).toMatchObject({
      attestable: true,
      computation: { source: "inline", block: { code: "SELECT 1" } },
    });
    expect(page(b, "metric.md").meta?.contract).toBeNull();
  });

  it("rule 35: sources stay in the order of the file, never ranked by usage_count", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": concept(
        "A",
        "sources:\n  - { id: few, resource: https://a.example, usage_count: 1 }\n  - { id: many, resource: https://b.example, usage_count: 9000 }\nusage_window: { from: 2026-06-01, to: 2026-06-30 }\n",
      ),
    });
    expect(page(b, "a.md").meta?.sources.map((s) => s.id)).toEqual(["few", "many"]);
  });

  it("rule 70: extension keys of the root index.md apply to the bundle", () => {
    const b = read({
      "index.md": '---\nokf_version: "0.3"\nx-acme-owner: finance\nowner: x\n---\n',
    });
    expect(b.meta.extensionKeys).toEqual(["x-acme-owner", "owner"]);
    expect(b.rootFrontMatter).toMatchObject({ "x-acme-owner": "finance" });
    // No extension-unprefixed for the root: it is no concept.
    expect(b.findings).toEqual([]);
  });
});
