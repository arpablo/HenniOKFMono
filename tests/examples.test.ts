import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionType } from "@okfmono/okf/extension-types";
import { HAZARD_KEY } from "@okfmono/okf/hazards";
import { conformance, FINDING_CODES, severityOf } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { profileOf, RELATION_TYPES, scpReader } from "@okfmono/okf-scp/scp";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleFindings, listFindings, staleFindings } from "@okfmono/okf-index/read";
import { setIndex } from "../test-support/helpers";

/**
 * The example bundles under examples/: the four bundles of the OKF project,
 * the manuals of an espresso machine and of its variant, and copies of the
 * two that use the OKF Structured Concept Profile, and the German
 * translations of those copies, the four united in one bundle, and a
 * bundle of skills for reviewing bundles, which raises no finding at all.
 * Each is read with the reading core as an
 * application would; none carries an extension key `x-…` but the map
 * `x-okf-scp` of the profile in the copies and translations. The bundles
 * `faulty-…` under faulty-examples/ break the rules on purpose, so that the findings can be seen
 * in the viewer; each raises the findings its pages name.
 */

const EXAMPLES = fileURLToPath(new URL("../examples", import.meta.url));
const FAULTY_EXAMPLES = fileURLToPath(new URL("../faulty-examples", import.meta.url));
const BUNDLES = [
  "okf-acme-retail",
  "okf-ga4",
  "okf-stackoverflow",
  "okf-crypto-bitcoin",
  "fina-s1",
  "fina-s2",
  "fina-s1-scp",
  "fina-s2-scp",
  "fina-s1-scp-de",
  "fina-s2-scp-de",
  "fina-scp-combined",
  "okf-review-skills",
  "my-virtual-gallery",
];
/** The bundles that break OKF or the profile on purpose. */
const FAULTY = [
  "faulty-okf",
  "faulty-okf-no-index",
  "faulty-scp",
  "faulty-scp-copy",
  "faulty-scp-root",
];
/** The copies with the profile, each with the bundle it was made from. */
const PROFILED = [
  ["fina-s1-scp", "fina-s1"],
  ["fina-s2-scp", "fina-s2"],
] as const;
/** The German translations of the copies, each with the bundle it translates. */
const TRANSLATED = [
  ["fina-s1-scp-de", "fina-s1-scp"],
  ["fina-s2-scp-de", "fina-s2-scp"],
] as const;
const PROFILE_KEY = "x-okf-scp";

/** The directory of an example bundle, faulty or not. */
function dirOf(name: string): string {
  return path.join(FAULTY.includes(name) ? FAULTY_EXAMPLES : EXAMPLES, name);
}

/** The folders of a directory. */
function foldersOf(dir: string): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

/** Every file of a bundle, by its path in the bundle. */
function filesOf(name: string): string[] {
  const dir = path.join(EXAMPLES, name);
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
    .sort();
}

function markdownFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? markdownFiles(p) : e.name.endsWith(".md") ? [p] : [];
  });
}

describe("the example bundles", () => {
  it("are the folders of examples/ and faulty-examples/", () => {
    expect(foldersOf(EXAMPLES)).toEqual([...BUNDLES].sort());
    expect(foldersOf(FAULTY_EXAMPLES)).toEqual([...FAULTY].sort());
  });

  it.each(BUNDLES)("%s declares OKF 0.3 and is conformant", (name) => {
    const bundle = readBundle(path.join(EXAMPLES, name), name, { readers: [scpReader] });
    const errors = bundle.findings
      .filter((f) => severityOf(f.code) === "error")
      .map((f) => `${f.code} ${f.file}: ${f.text}`);
    expect(errors).toEqual([]);
    expect(conformance(bundle.findings).conformant).toBe(true);
    expect(bundle.meta.okfVersion).toBe("0.3");
    expect(bundle.pages.length).toBeGreaterThan(5);
  });

  it.each([...BUNDLES, ...FAULTY])(
    "%s carries no key x- but those of the extensions",
    (name) => {
      for (const file of markdownFiles(dirOf(name))) {
        const fm = parseFrontMatter(fs.readFileSync(file, "utf8"));
        if (fm.state !== "ok") continue;
        const keys = Object.keys(fm.data).filter(
          (k) => k.startsWith("x-") && k !== PROFILE_KEY,
        );
        // The block of a hazard stands only on a page of the type OKF-Hazard.
        const own = extensionType(fm.data.type) === "hazard" ? [HAZARD_KEY] : [];
        expect(keys, path.relative(path.dirname(dirOf(name)), file)).toEqual(own);
      }
    },
  );
});

describe("the bundle of review skills", () => {
  it("raises no finding and holds four skills and a plugin that names two of them", () => {
    const bundle = readBundle(path.join(EXAMPLES, "okf-review-skills"), "okf-review-skills", {
      readers: [scpReader],
    });
    expect(bundle.findings.map((f) => `${f.code} ${f.file}: ${f.text}`)).toEqual([]);
    const typed = (kind: string) =>
      [...frontMatters("okf-review-skills")]
        .filter(([, data]) => extensionType(data.type) === kind)
        .map(([file]) => file)
        .sort();
    expect(typed("skill")).toEqual([
      "skills/check-okf-bundle.md",
      "skills/check-scp-bundle.md",
      "skills/check-writing-rules.md",
      "skills/write-okf-bundle.md",
    ]);
    expect(typed("plugin")).toEqual(["plugins/conformance.md"]);
    expect(typed("map")).toEqual([]);
    const plugin = frontMatters("okf-review-skills").get("plugins/conformance.md");
    expect(plugin?.[PROFILE_KEY]).toMatchObject({
      relations: {
        contains: ["../skills/check-okf-bundle.md", "../skills/check-scp-bundle.md"],
      },
    });
  });

  it("names every finding of a bundle in its checklists, with its severity", () => {
    const read = (file: string) =>
      fs.readFileSync(path.join(EXAMPLES, "okf-review-skills/reference", file), "utf8");
    const rows = (text: string) =>
      [...text.matchAll(/\| `([a-z-]+)` \| (error|warning|info) \|/g)].map((m) => [m[1], m[2]]);
    const okf = rows(read("okf-checklist.md"));
    const scp = rows(read("scp-checklist.md"));
    // Those of the application concern its sources, not a bundle.
    const codes = Object.entries(FINDING_CODES)
      .filter(([, info]) => info.rule !== "application")
      .map(([code, info]) => [code, info.severity]);
    const unique = (list: string[][]) => [...new Set(list.map((r) => r.join(" ")))].sort();
    expect(unique(scp)).toEqual(unique(codes.filter(([c]) => c.startsWith("scp-"))));
    expect(unique(okf)).toEqual(unique(codes.filter(([c]) => !c.startsWith("scp-"))));
    const known = Object.entries(RELATION_TYPES).flat();
    for (const type of known) expect(read("scp-checklist.md")).toContain(`\`${type}\``);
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

/** A block `warning` of one of the four levels, with the number of a list item it may stand in. */
const HAZARD_BLOCK =
  /^([ \t]*)(\d+\. )?```warning\n[ \t]*level: (?:danger|warning|caution|notice)\n[^]*?\n[ \t]*```[ \t]*\n\n?/gm;

/** Whether a file of an origin holds a safety message that became a hazard in the copy. */
function hasHazardBlock(file: string): boolean {
  return fs.readFileSync(file, "utf8").search(HAZARD_BLOCK) !== -1;
}

/**
 * The text of a page of an origin as its copy has it: without the safety
 * messages, which are pages of their own there, and without the embeds
 * that take those pages in where the messages stood. A message that was a
 * step of a list leaves the step, which the copy fills with its embed.
 */
function withoutHazards(value: string): string {
  return (
    value
      .replace(HAZARD_BLOCK, (_, indent: string, item?: string) =>
        item ? `${indent}${item}HAZARD\n\n` : "",
      )
      .replace(/^(\d+\. )\[[^\]]*\]\([^)]*hazards\/[^)]* "embed"\)$/m, "$1HAZARD")
      .replace(/^[ \t]*\[[^\]]*\]\([^)]*hazards\/[^)]* "embed"\)\n\n?/gm, "")
      .trimEnd() + "\n"
  );
}

describe("the copies with the Structured Concept Profile", () => {
  it.each(PROFILED)(
    "%s is %s with the profile and its safety messages as hazards",
    (copy, origin) => {
      let moved = 0;
      for (const [file] of frontMatters(origin)) {
        if (file === "index.md") continue;
        if (hasHazardBlock(path.join(EXAMPLES, origin, file))) moved++;
        expect(withoutHazards(content(path.join(EXAMPLES, copy, file))), file).toBe(
          withoutHazards(content(path.join(EXAMPLES, origin, file))),
        );
      }
      expect(moved).toBe(12);
      const bundle = readBundle(path.join(EXAMPLES, copy), copy, { readers: [scpReader] });
      expect(bundle.hazards.length).toBe(15);
      expect(bundle.hazards.every((h) => h.level !== null && h.standard === "iso_7010")).toBe(
        true,
      );
      // Each hazard belongs to the page that held it.
      const named = new Set(
        (profileOf(bundle)?.relations ?? [])
          .filter((r) => r.type === "has-hazard")
          .map((r) => ("file" in r.to ? r.to.file : r.to.id)),
      );
      expect(named.size).toBe(15);
    },
  );

  it.each(PROFILED)("%s declares the profile and gives every concept a URN", (copy) => {
    const all = frontMatters(copy);
    expect(all.get("index.md")?.[PROFILE_KEY]).toEqual({ profile: "0.2", lang: "en" });
    const ids = new Set<string>();
    for (const [file, data] of all) {
      if (file === "index.md" || !data.type) continue;
      const map = data[PROFILE_KEY] as { id: string; revision: number };
      expect(map.id, file).toMatch(
        /^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      // A page whose safety messages moved to hazards changed, and again when
      // it took them in as embeds, so its revision rose twice.
      const origin = path.join(EXAMPLES, copy.replace("-scp", ""), file);
      const changed = fs.existsSync(origin) && hasHazardBlock(origin);
      expect(map.revision, file).toBe(changed ? 3 : 1);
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

describe("the German translations of the copies", () => {
  it.each(TRANSLATED)("%s has the files and the images of %s", (de, en) => {
    expect(filesOf(de)).toEqual(filesOf(en));
    for (const file of filesOf(en).filter((f) => !f.endsWith(".md"))) {
      const same = fs
        .readFileSync(path.join(EXAMPLES, de, file))
        .equals(fs.readFileSync(path.join(EXAMPLES, en, file)));
      expect(same, file).toBe(true);
    }
  });

  it.each(TRANSLATED)(
    "%s gives every concept the id, revision and relations of %s",
    (de, en) => {
      const all = frontMatters(de);
      const origin = frontMatters(en);
      expect(all.get("index.md")?.[PROFILE_KEY]).toEqual({ profile: "0.2", lang: "de" });
      expect([...all.keys()].sort()).toEqual([...origin.keys()].sort());
      for (const [file, data] of all) {
        if (file === "index.md") continue;
        expect(data.type, file).toBe(origin.get(file)?.type);
        expect(data[PROFILE_KEY], file).toEqual(origin.get(file)?.[PROFILE_KEY]);
        expect(data.title, file).not.toBe(origin.get(file)?.title);
      }
    },
  );

  it("share a text exactly where the two German manuals share a concept id", () => {
    const s1 = frontMatters("fina-s1-scp-de");
    const s2 = frontMatters("fina-s2-scp-de");
    const id = (data: Record<string, unknown> | undefined) =>
      (data?.[PROFILE_KEY] as { id?: string } | undefined)?.id;
    for (const [file, data] of s1) {
      if (file === "index.md" || !data.type) continue;
      const same =
        text(path.join(EXAMPLES, "fina-s1-scp-de", file)) ===
        text(path.join(EXAMPLES, "fina-s2-scp-de", file));
      expect(id(data) === id(s2.get(file)), file).toBe(same);
    }
  });

  it("raise no finding across bundles together with the English copies", () => {
    const names = [
      "fina-s1-scp",
      "fina-s2-scp",
      "fina-s1-scp-de",
      "fina-s2-scp-de",
      "fina-scp-combined",
    ];
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okfmono-translations-"));
    const done = setIndex(
      dir,
      Object.fromEntries(names.map((n) => [n, path.join(EXAMPLES, n)])),
    );
    try {
      buildIndex(
        names.map((name) => ({
          name,
          directory: name,
          root: path.join(EXAMPLES, name),
          source: "",
          location: name,
          commit: null,
          rank: 0,
        })),
        path.join(dir, "index.sqlite"),
      );
      const scp = listFindings()
        .filter((f) => f.code.startsWith("scp-"))
        .map((f) => `${f.code} ${f.bundle} ${f.file}`);
      expect(scp).toEqual([]);
    } finally {
      done();
      fs.rmSync(dir, { recursive: true, force: true });
    }
    // Building the index of five bundles takes about five seconds on a CI runner.
  }, 30_000);
});

/** The four bundles in `fina-scp-combined`: each folder, with the bundle it holds and its language. */
const COMBINED = [
  ["fina-s1", "fina-s1-scp", null],
  ["fina-s2", "fina-s2-scp", null],
  ["fina-s1-de", "fina-s1-scp-de", "de"],
  ["fina-s2-de", "fina-s2-scp-de", "de"],
] as const;

describe("the four bundles with the profile in one bundle", () => {
  const combined = frontMatters("fina-scp-combined");

  it.each(COMBINED)(
    "%s holds the pages of %s with the same text, id and revision",
    (folder, origin, lang) => {
      const first = folder.replace("s2", "s1");
      for (const [file, data] of frontMatters(origin)) {
        if (file === "index.md" || !data.type) continue;
        const here = combined.get(`${folder}/${file}`);
        const at = here ? folder : first;
        const page = here ?? combined.get(`${first}/${file}`);
        expect(page, file).toBeDefined();
        expect(text(path.join(EXAMPLES, "fina-scp-combined", at, file)), file).toBe(
          text(path.join(EXAMPLES, origin, file)),
        );
        const block = data[PROFILE_KEY] as Record<string, unknown>;
        expect(page?.[PROFILE_KEY], file).toEqual(lang ? { ...block, lang } : block);
      }
    },
  );

  it("holds each page that is the same for both machines only once", () => {
    const s2 = frontMatters("fina-s2-scp");
    for (const [file, data] of frontMatters("fina-s1-scp")) {
      if (file === "index.md" || !data.type) continue;
      const id = (d: Record<string, unknown> | undefined) =>
        (d?.[PROFILE_KEY] as { id?: string } | undefined)?.id;
      const shared = id(data) === id(s2.get(file));
      expect(combined.has(`fina-s2/${file}`), file).toBe(!shared);
      expect(combined.has(`fina-s2-de/${file}`), file).toBe(!shared);
    }
  });

  it("has one map for each former bundle, the German maps translating the English", () => {
    const maps = [...combined]
      .filter(([, d]) => extensionType(d.type) === "map")
      .map(([file, d]) => [file, d[PROFILE_KEY] as Record<string, unknown>] as const);
    const own = maps.filter(([file]) => file.startsWith("maps/"));
    expect(own.map(([file]) => file).sort()).toEqual([
      "maps/fina-s1-de.md",
      "maps/fina-s1.md",
      "maps/fina-s2-de.md",
      "maps/fina-s2.md",
    ]);
    const block = (file: string) => own.find(([f]) => f === file)?.[1];
    expect(block("maps/fina-s1-de.md")).toEqual({ ...block("maps/fina-s1.md"), lang: "de" });
    expect(block("maps/fina-s2-de.md")).toEqual({ ...block("maps/fina-s2.md"), lang: "de" });
  });

  it("raises no finding of the profile, only the links of the Fina S2 to shared pages", () => {
    const bundle = readBundle(path.join(EXAMPLES, "fina-scp-combined"), "fina-scp-combined", {
      readers: [scpReader],
    });
    expect(bundle.maps.length).toBe(6);
    const other = bundle.findings.filter(
      (f) => !(f.code === "link-broken" && /^fina-s2(-de)?\//.test(f.file ?? "")),
    );
    expect(other).toEqual([]);
    expect(bundle.findings.length).toBe(34);
  });
});

/** The codes of the findings of a bundle read alone, each once and sorted. */
function codesOf(name: string): string[] {
  const bundle = readBundle(dirOf(name), name, { readers: [scpReader] });
  return [...new Set(bundle.findings.map((f) => f.code))].sort();
}

/** Every code the reading core reports in each faulty bundle read alone. */
const FAULTY_CODES: Record<string, string[]> = {
  "faulty-okf": [
    "actor-malformed",
    "attester-missing",
    "computation-blocks",
    "computation-missing",
    "computation-twice",
    "entry-incomplete",
    "extension-unprefixed",
    "footnote-source",
    "front-matter",
    "index-front-matter",
    "legacy-key",
    "link-broken",
    "link-scheme",
    "log-date",
    "log-front-matter",
    "log-order",
    "media-missing",
    "media-type",
    "not-a-concept",
    "okf-version-unknown",
    "path-hidden",
    "path-outside",
    "path-unresolved",
    "runtime-missing",
    "source-id-duplicate",
    "superseded-not-deprecated",
    "tags-scalar",
    "timestamp-date-only",
    "timestamp-malformed",
    "usage-window-missing",
    "value-unknown",
    "value-unquoted",
    "verification-outdated",
  ],
  "faulty-okf-no-index": ["index-missing", "okf-version-missing", "path-fallback"],
  "faulty-scp": [
    "embed-cycle",
    "embed-depth",
    "embed-inline",
    "embed-section",
    "embed-target",
    "hazard-block",
    "hazard-image",
    "hazard-level",
    "map-cycle",
    "map-empty",
    "map-entry",
    "not-a-concept",
    "scp-embed-language",
    "scp-hazard-target",
    "scp-id-duplicate",
    "scp-id-invalid",
    "scp-id-outside",
    "scp-key-unknown",
    "scp-lang-invalid",
    "scp-not-mapping",
    "scp-relation-cycle",
    "scp-relation-shape",
    "scp-relation-superseded",
    "scp-relation-target",
    "scp-relation-unknown",
    "scp-revision-invalid",
    "scp-role-retired",
    "scp-version-unknown",
  ],
  "faulty-scp-copy": ["scp-lang-invalid"],
  "faulty-scp-root": ["scp-not-mapping"],
};

/**
 * The codes no faulty bundle raises: two files whose names differ only by
 * case cannot stand in one folder on every system, a lower revision needs
 * an earlier reading, and the rest belong to the application.
 */
const NOT_SHOWN = [
  "path-case-clash",
  "scp-revision-decreased",
  "bundle-size",
  "bundle-duplicate",
  "sources-file",
  "source-fetch",
  "source-empty",
];

describe("the faulty bundles", () => {
  it.each(FAULTY)("%s raises the findings its pages name", (name) => {
    expect(codesOf(name)).toEqual(FAULTY_CODES[name]);
  });

  it("raise the findings across bundles and the time in the index, and every other code", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okfmono-faulty-"));
    const done = setIndex(dir, Object.fromEntries(FAULTY.map((n) => [n, dirOf(n)])));
    try {
      buildIndex(
        FAULTY.map((name) => ({
          name,
          directory: name,
          root: dirOf(name),
          source: "",
          location: name,
          commit: null,
          rank: 0,
        })),
        path.join(dir, "index.sqlite"),
      );
      const indexed = [...listFindings(), ...staleFindings(new Date())];
      const at = (code: string) =>
        indexed
          .filter((f) => f.code === code)
          .map((f) => `${f.bundle} ${f.file}`)
          .sort();
      expect(at("scp-revision-diverged")).toEqual([
        "faulty-scp copies/shared.md",
        "faulty-scp-copy shared.md",
      ]);
      expect(at("scp-translation-outdated")).toEqual(["faulty-scp copies/hardness-de.md"]);
      expect(at("stale")).toEqual(["faulty-okf trust/stale.md"]);
      // The page of findings of a bundle shows the codes of the bundle read
      // alone, and those across bundles and of the time on top.
      for (const name of FAULTY) {
        const shown = new Set(bundleFindings(name, new Date()).map((f) => f.code));
        expect(
          FAULTY_CODES[name].filter((c) => !shown.has(c as keyof typeof FINDING_CODES)),
          name,
        ).toEqual([]);
        expect(bundleFindings(name, new Date()).every((f) => f.bundle === name)).toBe(true);
      }
      const raised = new Set(indexed.map((f) => f.code));
      const missing = Object.keys(FINDING_CODES).filter(
        (c) => !raised.has(c as keyof typeof FINDING_CODES) && !NOT_SHOWN.includes(c),
      );
      expect(missing).toEqual([]);
    } finally {
      done();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
