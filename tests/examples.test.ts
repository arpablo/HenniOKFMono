import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";

/**
 * The example bundles under examples/: the four bundles of the OKF project,
 * the manuals of an espresso machine and of its variant, and copies of the
 * two that use the OKF Structured Concept Profile. Each is read with the
 * reading core as an application would; none carries an extension key
 * `x-…` but the map `x-okf-scp` of the profile in the copies.
 */

const EXAMPLES = fileURLToPath(new URL("../examples", import.meta.url));
const BUNDLES = [
  "okf-acme-retail",
  "okf-ga4",
  "okf-stackoverflow",
  "okf-crypto-bitcoin",
  "fina-s1",
  "fina-s2",
  "fina-s1-scp",
  "fina-s2-scp",
];
/** The copies with the profile, each with the bundle it was made from. */
const PROFILED = [
  ["fina-s1-scp", "fina-s1"],
  ["fina-s2-scp", "fina-s2"],
] as const;
const PROFILE_KEY = "x-okf-scp";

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
      const keys = Object.keys(fm.data).filter((k) => k.startsWith("x-") && k !== PROFILE_KEY);
      expect(keys, path.relative(EXAMPLES, file)).toEqual([]);
    }
  });
});

/** The front matter of every Markdown file of a bundle, by its path in the bundle. */
function frontMatters(name: string): Map<string, Record<string, unknown>> {
  const dir = path.join(EXAMPLES, name);
  const out = new Map<string, Record<string, unknown>>();
  for (const file of markdownFiles(dir)) {
    const fm = parseFrontMatter(fs.readFileSync(file, "utf8"));
    if (fm.state === "ok") out.set(path.relative(dir, file).split(path.sep).join("/"), fm.data);
  }
  return out;
}

/** A file without the block of the profile and without `generated`. */
function text(file: string): string {
  return fs
    .readFileSync(file, "utf8")
    .replace(/^x-okf-scp:\n(?: {2}.*\n)+/m, "")
    .replace(/^generated:.*$/m, "");
}

/** The text of a file with one name of the machine. */
function content(file: string): string {
  return text(file).replaceAll("Fina S1", "Fina S2");
}

describe("the copies with the Structured Concept Profile", () => {
  it.each(PROFILED)("%s is %s with the profile and nothing else", (copy, origin) => {
    for (const [file] of frontMatters(origin)) {
      if (file === "index.md") continue;
      expect(content(path.join(EXAMPLES, copy, file)), file).toBe(
        content(path.join(EXAMPLES, origin, file)),
      );
    }
  });

  it.each(PROFILED)("%s declares the profile and gives every concept a URN", (copy) => {
    const all = frontMatters(copy);
    expect(all.get("index.md")?.[PROFILE_KEY]).toEqual({ profile: "0.1", lang: "en" });
    const ids = new Set<string>();
    for (const [file, data] of all) {
      if (file === "index.md" || !data.type) continue;
      const map = data[PROFILE_KEY] as { id: string; revision: number };
      expect(map.id, file).toMatch(
        /^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      expect(map.revision, file).toBe(1);
      expect(ids.has(map.id), file).toBe(false);
      ids.add(map.id);
    }
  });

  it("share a concept id exactly where the two texts are the same, else relate as variants", () => {
    const s1 = frontMatters("fina-s1-scp");
    const s2 = frontMatters("fina-s2-scp");
    const block = (data: Record<string, unknown> | undefined) =>
      data?.[PROFILE_KEY] as
        { id?: string; relations?: { "variant-of"?: string[] } } | undefined;
    let shared = 0;
    for (const [file, data] of s1) {
      if (file === "index.md" || !data.type) continue;
      const same =
        text(path.join(EXAMPLES, "fina-s1-scp", file)) ===
        text(path.join(EXAMPLES, "fina-s2-scp", file));
      const a = block(data);
      const b = block(s2.get(file));
      expect(a?.id === b?.id, file).toBe(same);
      expect(b?.relations?.["variant-of"], file).toEqual(same ? undefined : [a?.id]);
      if (same) shared++;
    }
    expect(shared).toBeGreaterThan(10);
  });
});
