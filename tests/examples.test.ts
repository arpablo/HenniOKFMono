import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";

/**
 * The example bundles under examples/: the four bundles of the OKF project
 * and the manuals of an espresso machine and of its variant. Each is read with the reading
 * core as an application would; none carries an extension key `x-…`.
 */

const EXAMPLES = fileURLToPath(new URL("../examples", import.meta.url));
const BUNDLES = [
  "okf-acme-retail",
  "okf-ga4",
  "okf-stackoverflow",
  "okf-crypto-bitcoin",
  "fina-s1",
  "fina-s2",
];

function markdownFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? markdownFiles(p) : e.name.endsWith(".md") ? [p] : [];
  });
}

describe("the example bundles", () => {
  it("are the folders of examples/", () => {
    const folders = fs
      .readdirSync(EXAMPLES, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
    expect(folders).toEqual([...BUNDLES].sort());
  });

  it.each(BUNDLES)("%s declares OKF 0.3 and is conformant", (name) => {
    const bundle = readBundle(path.join(EXAMPLES, name), name);
    const errors = bundle.findings
      .filter((f) => severityOf(f.code) === "error")
      .map((f) => `${f.code} ${f.file}: ${f.text}`);
    expect(errors).toEqual([]);
    expect(conformance(bundle.findings).conformant).toBe(true);
    expect(bundle.meta.okfVersion).toBe("0.3");
    expect(bundle.pages.length).toBeGreaterThan(5);
  });

  it.each(BUNDLES)("%s carries no key x-…", (name) => {
    for (const file of markdownFiles(path.join(EXAMPLES, name))) {
      const fm = parseFrontMatter(fs.readFileSync(file, "utf8"));
      if (fm.state !== "ok") continue;
      const keys = Object.keys(fm.data).filter((k) => k.startsWith("x-"));
      expect(keys, path.relative(EXAMPLES, file)).toEqual([]);
    }
  });
});
