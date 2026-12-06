import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";

/**
 * The bundle under knowledge/, read with the reading core of this
 * repository: a conformant OKF 0.3 bundle without any finding, in which
 * every page is listed in the index.md of its folder and carries complete
 * front matter.
 */

const KNOWLEDGE = fileURLToPath(new URL("../knowledge", import.meta.url));
const FIELDS = ["type", "title", "description", "tags", "generated"];

describe("knowledge/ as OKF 0.3 bundle", () => {
  const bundle = readBundle(KNOWLEDGE, "knowledge");
  const list = (level: string) =>
    bundle.findings
      .filter((f) => severityOf(f.code) === level)
      .map((f) => `${f.code} ${f.file}:${f.line ?? ""} ${f.text}`);

  it("declares OKF 0.3 with title, description and license", () => {
    expect(bundle.meta.okfVersion).toBe("0.3");
    expect(bundle.pages.length).toBeGreaterThan(20);
    expect(bundle.meta.title).toBeTruthy();
    expect(bundle.meta.description).toBeTruthy();
    expect(bundle.meta.license).toEqual({ kind: "spdx", expression: "Apache-2.0" });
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
