import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { scpReader } from "@okfmono/okf-scp/scp";

/**
 * The bundles of the repository under manuals/, read with its reading core:
 * the documentation of the OKF Viewer, the two articles that introduce it,
 * the draft of the Structured Concept Profile, the extension types of the
 * viewer, the reference of its UI components, the tutorial on the packages,
 * the guide to changing the viewer in its code and the guide to sources of
 * one's own. Each is a conformant OKF 0.3 bundle without any finding, in
 * which every page is listed in the index.md of its folder and carries
 * complete front matter.
 */

const BUNDLES = [
  {
    dir: "manuals/okf-viewer-documentation",
    title: "OKF Viewer Documentation",
    pages: 50,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/introducing-okf-viewer",
    title: "Introducing the OKF Viewer",
    pages: 14,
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
  {
    dir: "manuals/okf-ui-components",
    title: "UI components of the OKF Viewer",
    pages: 10,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/build-your-own-okf-app",
    title: "Build your own OKF app",
    pages: 21,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/enhance-okf-viewer",
    title: "Enhance OKF Viewer",
    pages: 6,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/connect-knowledge-sources",
    title: "Connect Your Knowledge Sources",
    pages: 12,
    license: "Apache-2.0",
  },
];
const FIELDS = ["type", "title", "description", "tags", "generated"];

describe.each(BUNDLES)("$dir as OKF 0.3 bundle", ({ dir, title, pages, license }) => {
  const ROOT = fileURLToPath(new URL(`../${dir}`, import.meta.url));
  const bundle = readBundle(ROOT, path.basename(dir), { readers: [scpReader] });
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
      const fm = parseFrontMatter(fs.readFileSync(path.join(ROOT, page.file), "utf8"));
      expect(fm.state, page.file).toBe("ok");
      if (fm.state !== "ok") continue;
      for (const key of FIELDS) expect(fm.data[key], `${page.file}: ${key}`).toBeTruthy();
    }
  });

  it("every page is listed in the index.md of its folder", () => {
    for (const page of bundle.pages.filter((p) => p.kind === "concept")) {
      const dir = path.posix.dirname(page.file);
      const index = fs.readFileSync(path.join(ROOT, dir, "index.md"), "utf8");
      expect(index, page.file).toContain(`(${path.posix.basename(page.file)})`);
    }
  });
});
