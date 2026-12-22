import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Database from "better-sqlite3";
import yazl from "yazl";
import { indexConfig } from "@okfmono/okf-index/config";
import { getBundle } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import type { IndexBuild } from "../src/lib/index-builder";
import { buildId } from "../src/lib/build-id";
import { switchExtension } from "../src/lib/extensions";
import {
  configureReading,
  currentLibrary,
  readNow,
  readSources,
  resetLibrary,
} from "../src/lib/library";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/**
 * After a restart the index of the run before stays in use while nothing it
 * was built from changed; else it is built anew.
 */

type Options = Parameters<typeof configureReading>[0];
const SLOT = Symbol.for("okfmono.bundle-viewer.reading");
const usual = (globalThis as unknown as Record<symbol, Options>)[SLOT];
const environment = { ...process.env };

let dir: string;
let builds: IndexBuild[];
/** The build of the application that runs. */
let application: string | null;

const page = (text: string) => `---\ntype: Note\ntitle: One\n---\n\n${text}\n`;
const index = () => path.join(dir, "data", "index.sqlite");
const libraryFile = () => path.join(dir, "data", "library.json");

/** What a new process finds: nothing in memory, the data directory as it is. */
function restart() {
  resetLibrary();
  builds = [];
  return currentLibrary();
}

beforeEach(async () => {
  dir = tempDir("restart");
  application = "build-1";
  builds = [];
  configureReading({
    ...usual,
    application: () => application,
    build: (build) => {
      builds.push(build);
      return usual.build(build);
    },
  });
  writeFiles(dir, {
    // A link that leads nowhere, for a finding.
    "bundles/notes/index.md": "# Notes\n\n- [Gone](gone.md) - Not there.\n",
    "bundles/notes/one.md": page("zebrafinch"),
    "library.json": JSON.stringify({
      sources: [
        { id: "own", kind: "directory", directory: "bundles", layout: "collection" },
        { id: "missing", kind: "directory", directory: "nowhere", layout: "bundle" },
      ],
    }),
  });
  process.env.OKF_LIBRARY = path.join(dir, "library.json");
  process.env.OKF_DATA = path.join(dir, "data");
  await currentLibrary();
});

afterEach(() => {
  configureReading(usual);
  resetLibrary();
  vi.restoreAllMocks();
  process.env = { ...environment };
  cleanUp();
});

it("goes on with the index of the run before, with the same state", async () => {
  const before = await currentLibrary();
  expect(builds).toHaveLength(1);
  expect(before.findings.length).toBeGreaterThan(1);
  const { ino } = fs.statSync(index());
  const after = await restart();
  expect(builds).toHaveLength(0);
  expect(fs.statSync(index()).ino).toBe(ino);
  expect(after.run).toMatchObject({ built: false, failure: null });
  expect({ ...after, run: null, builtAt: null }).toEqual({
    ...before,
    run: null,
    builtAt: null,
  });
  // The time is that of the build, not of the restart.
  expect(Date.parse(after.builtAt!)).toBeLessThanOrEqual(Date.parse(before.builtAt!));
  expect(search("zebrafinch", {}, 10, 0)?.total).toBe(1);
  // Later readings compare with what the index was built from.
  await readNow();
  expect(builds).toHaveLength(1);
});

const CHANGES: Record<string, () => void> = {
  "a page changed": () => writeFiles(dir, { "bundles/notes/one.md": page("A kestrel sat.") }),
  "a bundle came": () => writeFiles(dir, { "bundles/more/index.md": "# More\n" }),
  "a source went": () => {
    const data = JSON.parse(fs.readFileSync(libraryFile(), "utf8"));
    fs.writeFileSync(
      libraryFile(),
      JSON.stringify({ ...data, sources: data.sources.slice(0, 1) }),
    );
  },
  "a source could be read again": () => fs.mkdirSync(path.join(dir, "nowhere")),
  "an extension was switched off": () => {
    const config = { data: path.join(dir, "data") } as Parameters<typeof switchExtension>[0];
    switchExtension(config, "maps", false);
  },
  "the application is another build": () => (application = "build-2"),
  "the application has no build": () => (application = null),
  "the index has another schema": () => {
    const db = new Database(index());
    db.prepare("UPDATE meta SET value = '0' WHERE key = 'schema'").run();
    db.close();
  },
  "the index is cut off": () => fs.truncateSync(index(), fs.statSync(index()).size / 2),
  "the index is no database": () => fs.writeFileSync(index(), "nothing"),
  "the index is gone": () => fs.rmSync(index()),
};

for (const [name, change] of Object.entries(CHANGES)) {
  it(`builds anew when ${name}`, async () => {
    resetLibrary();
    change();
    const state = await restart();
    expect(builds).toHaveLength(1);
    expect(state.run?.built).toBe(true);
    expect(state.bundles.map((b) => b.slug)).toContain("notes");
  });
}

it("keeps the unpacked files of a zip source, and unpacks them again when they were lost", async () => {
  const archive = new yazl.ZipFile();
  archive.addBuffer(Buffer.from("# Lamp\n"), "index.md");
  archive.end();
  await pipeline(archive.outputStream, fs.createWriteStream(path.join(dir, "lamp.zip")));
  const data = JSON.parse(fs.readFileSync(libraryFile(), "utf8"));
  data.sources.push({ id: "lamp", kind: "zip", file: path.join(dir, "lamp.zip") });
  fs.writeFileSync(libraryFile(), JSON.stringify(data));
  const lamp = () => path.join(indexConfig().bundleRoot(getBundle("lamp")!), "index.md");
  await restart();
  expect(builds).toHaveLength(1);
  await restart();
  expect(builds).toHaveLength(0);
  expect(fs.existsSync(lamp())).toBe(true);
  fs.rmSync(path.join(dir, "data", "storage"), { recursive: true });
  await restart();
  expect(fs.existsSync(lamp())).toBe(true);
});

it("does not take over an index that was built without a build of the application", async () => {
  application = null;
  await readNow();
  application = "build-1";
  await restart();
  expect(builds).toHaveLength(1);
});

it("builds with the next reading what changed after the restart", async () => {
  await restart();
  writeFiles(dir, { "bundles/notes/one.md": page("A kestrel sat on the roof.") });
  const later = Date.now() + 120_000;
  vi.spyOn(Date, "now").mockReturnValue(later);
  await currentLibrary();
  expect(builds).toHaveLength(1);
  expect(search("kestrel", {}, 10, 0)?.total).toBe(1);
});

it("tells the build which code reads the bundles, and only Read now to read them all", async () => {
  await readSources();
  await readNow();
  // Asked for together, both get the reading that does more.
  await Promise.all([readSources(), readNow()]);
  expect(builds.map((b) => b.full)).toEqual([false, false, true, true]);
  expect(builds.map((b) => b.reader)).toEqual(Array(4).fill("build-1"));
});

it("notices with POST /sync a page that changed without its size and time", async () => {
  const file = path.join(dir, "bundles/notes/one.md");
  const { atime, mtime } = fs.statSync(file);
  writeFiles(dir, { "bundles/notes/one.md": page("nightjar..") });
  fs.utimesSync(file, atime, mtime);
  await readSources();
  expect(search("nightjar", {}, 10, 0)?.total).toBe(1);
  expect(search("zebrafinch", {}, 10, 0)?.total).toBe(0);
});

it("names the build of the application only in production", () => {
  writeFiles(dir, { ".next/BUILD_ID": "abc\n" });
  expect(buildId({ NODE_ENV: "production" }, dir)).toBe("abc");
  expect(buildId({ NODE_ENV: "development" }, dir)).toBeNull();
  expect(buildId({ NODE_ENV: "production" }, path.join(dir, "bundles"))).toBeNull();
});
