import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { scpReader } from "@okfmono/okf-scp/scp";

/**
 * The bundles of the repository, read with its reading core: knowledge/,
 * which explains the repository, and the two handbooks, the article of
 * the OKF Viewer and the draft of the Structured Concept Profile under manuals/. Each is a conformant OKF 0.3 bundle without any
 * finding, in which every page is listed in the index.md of its folder and
 * carries complete front matter.
 */

const BUNDLES = [
  { dir: "knowledge", title: "HenniOKFMono", pages: 20, license: "Apache-2.0" },
  {
    dir: "manuals/henniokf-quickstart",
    title: "OKF Viewer Quickstart",
    pages: 8,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/henniokf-manual",
    title: "OKF Viewer Manual",
    pages: 21,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/henniokf-publishing",
    title: "Publishing Bundles with the OKF Viewer",
    pages: 10,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/introducing-henniokf",
    title: "Introducing the OKF Viewer",
    pages: 13,
    license: "CC-BY-4.0",
  },
  {
    dir: "manuals/okf-structured-concept-profile",
    title: "OKF Structured Concept Profile",
    pages: 6,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/okf-viewer-extensions",
    title: "Extension types of the OKF Viewer",
    pages: 4,
    license: "Apache-2.0",
  },
];
const FIELDS = ["type", "title", "description", "tags", "generated"];

describe.each(BUNDLES)("$dir as OKF 0.3 bundle", ({ dir, title, pages, license }) => {
  const KNOWLEDGE = fileURLToPath(new URL(`../${dir}`, import.meta.url));
  const bundle = readBundle(KNOWLEDGE, path.basename(dir), { readers: [scpReader] });
  const list = (level: string) =>
    bundle.findings
      .filter((f) => severityOf(f.code) === level)
      .map((f) => `${f.code} ${f.file}:${f.line ?? ""} ${f.text}`);

  it("declares OKF 0.3 with title, description and license", () => {
    expect(bundle.meta.okfVersion).toBe("0.3");
    expect(bundle.pages.length).toBeGreaterThan(pages);
    expect(bundle.meta.title).toBe(title);
    expect(bundle.meta.description).toBeTruthy();
    expect(bundle.meta.license).toEqual({ kind: "spdx", expression: license });
  });

  it("is read without errors, warnings or infos", () => {
    expect(list("error")).toEqual([]);
    expect(list("warning")).toEqual([]);
    expect(list("info")).toEqual([]);
    expect(conformance(bundle.findings).conformant).toBe(true);
  });

  it("every page is a concept with complete front matter", () => {
    for (const page of bundle.pages.filter((p) => p.kind !== "index" && p.kind !== "log")) {
      expect(page.kind, page.file).toBe("concept");
      const fm = parseFrontMatter(fs.readFileSync(path.join(KNOWLEDGE, page.file), "utf8"));
      expect(fm.state, page.file).toBe("ok");
      if (fm.state !== "ok") continue;
      for (const key of FIELDS) expect(fm.data[key], `${page.file}: ${key}`).toBeTruthy();
    }
  });

  it("every page is listed in the index.md of its folder", () => {
    for (const page of bundle.pages.filter((p) => p.kind === "concept")) {
      const dir = path.posix.dirname(page.file);
      const index = fs.readFileSync(path.join(KNOWLEDGE, dir, "index.md"), "utf8");
      expect(index, page.file).toContain(`(${path.posix.basename(page.file)})`);
    }
  });
});
