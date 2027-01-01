import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { scpModule } from "@okfmono/okf-scp/scp";

/**
 * The bundles of the repository under manuals/, read with its reading core:
 * the entry point for newcomers, the documentation of the OKF Viewer, the articles that introduce it,
 * the draft of the Structured Concept Profile, the extension types of the
 * viewer and the handbook for developers. Each is a conformant OKF 0.3 bundle
 * without any finding, in which every page is listed in the index.md of its
 * folder and carries complete front matter.
 */

const BUNDLES = [
  {
    dir: "manuals/welcome-to-the-okf-viewer",
    title: "Welcome to the OKF Viewer",
    pages: 5,
    license: "Apache-2.0",
  },
  {
    dir: "manuals/okf-viewer-documentation",
    title: "OKF Viewer Documentation",
    pages: 75,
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
    dir: "manuals/developer-handbook",
    title: "OKF Viewer Developer Handbook",
    pages: 75,
    license: "Apache-2.0",
  },
];
const FIELDS = ["type", "title", "description", "tags", "generated"];

describe.each(BUNDLES)("$dir as OKF 0.3 bundle", ({ dir, title, pages, license }) => {
  const ROOT = fileURLToPath(new URL(`../${dir}`, import.meta.url));
  const bundle = readBundle(ROOT, path.basename(dir), { modules: [scpModule] });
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

/**
 * The entry point links to the documentation on the public viewer, not within
 * the bundle, so the reading core cannot check these links: a page that moves
 * in `manuals/` must move there too.
 */
describe("manuals/welcome-to-the-okf-viewer", () => {
  const MANUALS = fileURLToPath(new URL("../manuals", import.meta.url));
  const ENTRY = path.join(MANUALS, "welcome-to-the-okf-viewer");
  const read = (file: string) => fs.readFileSync(path.join(ENTRY, file), "utf8");

  it("links only to pages and sections of the documentation that exist", () => {
    // Bundles of the public viewer that lie in the repository of the examples.
    const elsewhere = new Set(["fina-scp-combined"]);
    const address =
      /https:\/\/okfviewer\.henrietteeinstein\.cloud\/bundles\/([^/)#\s]+)(?:\/read\/([^)#\s]+))?(?:#([^)\s]+))?\)/g;
    let links = 0;
    for (const file of fs.readdirSync(ENTRY).filter((f) => f.endsWith(".md"))) {
      for (const [link, slug, route, section] of read(file).matchAll(address)) {
        links++;
        if (elsewhere.has(slug)) continue;
        const target = path.join(MANUALS, slug, `${route ?? "index"}.md`);
        expect(fs.existsSync(target), `${file}: ${link}`).toBe(true);
        if (!section) continue;
        const sections = [...fs.readFileSync(target, "utf8").matchAll(/^#+ (.+)$/gm)].map(
          ([, title]) =>
            title
              .toLowerCase()
              .replace(/[^a-z0-9 -]/g, "")
              .replaceAll(" ", "-"),
        );
        expect(sections, `${file}: ${link}`).toContain(section);
      }
    }
    expect(links).toBeGreaterThan(30);
  });

  it("names the newest release of What's new on its start page", () => {
    const newest = /^# (\d+\.\d+\.\d+), (.+)$/m.exec(read("whats-new.md"));
    expect(newest).not.toBeNull();
    expect(read("index.md").replace(/\s+/g, " ")).toContain(
      `**${newest![1]}** of ${newest![2]}.`,
    );
  });

  it("gives the desktop app the version of the newest release", () => {
    const newest = /^# (\d+\.\d+\.\d+), /m.exec(read("whats-new.md"))?.[1];
    for (const file of ["package.json", "package-lock.json"]) {
      const text = fs.readFileSync(path.join(MANUALS, "../apps/desktop", file), "utf8");
      expect((JSON.parse(text) as { version: string }).version, file).toBe(newest);
    }
  });
});
