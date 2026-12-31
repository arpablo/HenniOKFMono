import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { afterEach, beforeEach, expect, it } from "vitest";
import { extensionSet } from "@okfmono/okf/extensions";
import { type BuildOptions, type BundleLocation, buildIndex } from "../src/build";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/**
 * An index that takes over the bundles that did not change holds the same,
 * row for row, as one built from every bundle.
 */

const EXAMPLES = path.resolve(import.meta.dirname, "../../../examples");
const FAULTY = path.resolve(import.meta.dirname, "../../../faulty-examples");
const TABLES = [
  "bundle",
  "page",
  "edge",
  "page_link",
  "scp_relation",
  "scp_seen",
  "map_entry",
  "node",
  "media",
  "finding",
  "search",
];

let dir: string;
let previous: string;
let locations: BundleLocation[];

const usual: BuildOptions = { reader: "build-1" };
const location = (name: string, source = "", rank = 0): BundleLocation => ({
  name,
  directory: source ? `${source}/${name}` : name,
  root: path.join(dir, source, name),
  source,
  location: name,
  commit: null,
  rank,
});

function rows(file: string) {
  const db = new Database(file, { readonly: true });
  try {
    return Object.fromEntries(
      TABLES.map((t) => [t, db.prepare(`SELECT rowid AS n, * FROM ${t} ORDER BY rowid`).all()]),
    );
  } finally {
    db.close();
  }
}

/** Builds on the index before and in full, compares both, and says how many bundles were taken over. */
function rebuilt(options: BuildOptions = usual, before: string | null = previous) {
  const parts = path.join(dir, "parts.sqlite");
  const full = path.join(dir, "full.sqlite");
  const a = buildIndex(locations, parts, [], null, before, options);
  const b = buildIndex(locations, full, [], null, before, { ...options, full: true });
  expect(b.reused).toBe(0);
  expect(a.findings).toEqual(b.findings);
  expect(a.counts).toEqual(b.counts);
  expect(rows(parts)).toEqual(rows(full));
  return a;
}

const scp = (revision: number, lang: string, text: string) =>
  [
    "---",
    "type: Note",
    "title: Lamp",
    `x-okf-scp: { id: "urn:uuid:8293b09e-8fb6-4347-90f0-895bceb2e5ff", revision: ${revision}, lang: ${lang} }`,
    "---",
    "",
    text,
    "",
  ].join("\n");

beforeEach(() => {
  dir = tempDir("reuse");
  previous = path.join(dir, "index.sqlite");
  for (const name of ["fina-s1-scp", "okf-review-skills"]) {
    fs.cpSync(path.join(EXAMPLES, name), path.join(dir, name), { recursive: true });
  }
  const faulty = fs.readdirSync(FAULTY).filter((n) => n.startsWith("faulty-"));
  for (const name of faulty) {
    fs.cpSync(path.join(FAULTY, name), path.join(dir, name), { recursive: true });
  }
  const profile = '---\nokf_version: "0.2"\nx-okf-scp: { profile: "0.2" }\n---\n\n';
  writeFiles(dir, {
    "lamp-en/index.md": `${profile}# Lamp\n\n- [Lamp](lamp.md) - It.\n`,
    "lamp-en/lamp.md": scp(1, "en", "A lamp."),
    "lamp-de/index.md": `${profile}# Lampe\n\n- [Lampe](lamp.md) - Sie.\n`,
    "lamp-de/lamp.md": scp(1, "de", "Eine Lampe."),
    "one/notes/index.md": "# First notes\n",
    "two/notes/index.md": "# Second notes\n\n![A](a.png)\n",
    "two/notes/a.png": "no picture",
  });
  locations = [
    ...["fina-s1-scp", "okf-review-skills", ...faulty, "lamp-en", "lamp-de"].map((n) =>
      location(n),
    ),
    location("notes", "one", 1),
    location("notes", "two", 2),
  ];
  buildIndex(locations, previous, [], null, null, usual);
});

afterEach(cleanUp);

it("takes over every bundle when nothing changed", () => {
  expect(rebuilt().reused).toBe(locations.length);
}, 90_000);

it("reads the bundle that changed, and corrects the findings of the others", () => {
  fs.writeFileSync(path.join(dir, "lamp-en/lamp.md"), scp(2, "en", "A better lamp."));
  const { reused, findings } = rebuilt();
  expect(reused).toBe(locations.length - 1);
  const outdated = findings.filter((f) => f.code === "scp-translation-outdated");
  expect(outdated.map((f) => f.bundle)).toContain("lamp-de");
  // The next build on top of it goes back again, and tells the lower revision once.
  fs.renameSync(path.join(dir, "parts.sqlite"), previous);
  fs.writeFileSync(path.join(dir, "lamp-en/lamp.md"), scp(1, "en", "A lamp."));
  const back = rebuilt();
  expect(back.reused).toBe(locations.length - 1);
  const codes = back.findings.filter((f) => f.scope.startsWith("lamp-")).map((f) => f.code);
  expect(codes).toContain("scp-revision-decreased");
  expect(codes).not.toContain("scp-translation-outdated");
}, 90_000);

it("gives a bundle its new slug, place and commit without reading it", () => {
  locations = locations.filter((l) => l.source !== "one").reverse();
  locations = locations.map((l) => ({ ...l, commit: "abc" }));
  const { reused } = rebuilt();
  expect(reused).toBe(locations.length);
  const bundles = rows(path.join(dir, "parts.sqlite")).bundle as Record<string, unknown>[];
  expect(bundles[0]).toMatchObject({ slug: "notes", directory: "two/notes", commit_id: "abc" });
}, 90_000);

it("takes over a bundle that lies elsewhere now, with its media as they are", () => {
  fs.cpSync(path.join(dir, "two"), path.join(dir, "moved"), { recursive: true });
  fs.writeFileSync(path.join(dir, "moved/notes/a.png"), "another picture");
  locations = locations.map((l) =>
    l.source === "two" ? { ...l, root: path.join(dir, "moved/notes"), location: "x" } : l,
  );
  expect(rebuilt().reused).toBe(locations.length);
}, 90_000);

const CHANGES: Record<string, () => void> = {
  "a page changed without its size and time": () => {
    const file = path.join(dir, "one/notes/index.md");
    const { atime, mtime } = fs.statSync(file);
    fs.writeFileSync(file, "# Other notes\n");
    fs.utimesSync(file, atime, mtime);
  },
  "a page came": () => writeFiles(dir, { "one/notes/new.md": "# New\n" }),
  "a page went": () => fs.rmSync(path.join(dir, "lamp-en/lamp.md")),
  "a page took another name": () =>
    fs.renameSync(path.join(dir, "lamp-en/lamp.md"), path.join(dir, "lamp-en/light.md")),
  "a page grew too large": () =>
    fs.writeFileSync(path.join(dir, "lamp-en/lamp.md"), "a".repeat(2 * 1024 * 1024 + 1)),
  "a picture went": () => fs.rmSync(path.join(dir, "two/notes/a.png")),
  "a folder came": () => fs.mkdirSync(path.join(dir, "one/notes/empty")),
};

for (const [name, change] of Object.entries(CHANGES)) {
  it(`reads a bundle again when ${name}`, () => {
    change();
    expect(rebuilt().reused).toBe(locations.length - 1);
  }, 90_000);
}

it("reads every bundle when something other than the bundles changed", () => {
  expect(rebuilt({ reader: "build-2" }).reused).toBe(0);
  expect(rebuilt({}).reused).toBe(0);
  expect(rebuilt({ ...usual, extensions: extensionSet(["maps"]) }).reused).toBe(0);
  expect(rebuilt(usual, path.join(dir, "none.sqlite")).reused).toBe(0);
  const db = new Database(previous);
  db.prepare("UPDATE meta SET value = '0' WHERE key = 'schema'").run();
  db.close();
  expect(rebuilt().reused).toBe(0);
  fs.truncateSync(previous, fs.statSync(previous).size / 2);
  expect(rebuilt().reused).toBe(0);
  fs.writeFileSync(previous, "nothing");
  expect(rebuilt().reused).toBe(0);
}, 180_000);
