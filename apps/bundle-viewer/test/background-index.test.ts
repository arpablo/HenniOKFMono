import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import yazl from "yazl";
import { search } from "@okfmono/okf-index/search";
import { indexConfig } from "@okfmono/okf-index/config";
import { getBundle, listBundles, pageByRoute } from "@okfmono/okf-index/read";
import type { IndexBuild } from "../src/lib/index-builder";
import {
  RETAIN_MS,
  buildingSince,
  configureReading,
  currentLibrary,
  readChange,
  readNow,
  resetLibrary,
} from "../src/lib/library";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/**
 * The index is built in the background: readers keep the last version, and
 * the index, its sources and the state change together.
 */

type Options = Parameters<typeof configureReading>[0];
const SLOT = Symbol.for("okfmono.bundle-viewer.reading");
const usual = (globalThis as unknown as Record<symbol, Options>)[SLOT];
const environment = { ...process.env };

let dir: string;
let now: number;
/** The builds that wait to be let go, in their order. */
let held: { build: IndexBuild; go: () => void; fail: (error: Error) => void }[];

const page = (title: string, text: string) =>
  `---\ntype: Note\ntitle: ${title}\n---\n\n${text}\n`;
const later = (ms: number) => vi.spyOn(Date, "now").mockReturnValue((now += ms));
/** The zip source with this text on its page. */
async function zip(text: string): Promise<void> {
  const archive = new yazl.ZipFile();
  archive.addBuffer(Buffer.from("# Lamp\n"), "index.md");
  archive.addBuffer(Buffer.from(page("Care", text)), "care.md");
  archive.end();
  await pipeline(archive.outputStream, fs.createWriteStream(path.join(dir, "lamp.zip")));
}
const states = () =>
  fs.readdirSync(path.join(dir, "data", "storage", "lamp")).filter((n) => /^state-/.test(n));
/** Where the page lies that the index in use names. */
const careFile = () => {
  const bundle = getBundle("lamp")!;
  return path.join(indexConfig().bundleRoot(bundle), "care.md");
};

/** From now on a build waits until the test lets it go; requests do not wait. */
function hold(): void {
  configureReading({
    waitMs: 0,
    build: async (build) => {
      await new Promise<void>((resolve, reject) =>
        held.push({ build, go: resolve, fail: reject }),
      );
      return usual.build(build);
    },
  });
}

beforeEach(async () => {
  dir = tempDir("background-index");
  held = [];
  writeFiles(dir, {
    "bundles/notes/index.md": "# Notes\n",
    "bundles/notes/one.md": page("One", "zebrafinch"),
    "library.json": JSON.stringify({
      sources: [
        { id: "own", kind: "directory", directory: "bundles", layout: "collection" },
        { id: "lamp", kind: "zip", file: "lamp.zip" },
      ],
      folders: [],
    }),
  });
  await zip("Wipe it.");
  process.env.OKF_LIBRARY = path.join(dir, "library.json");
  process.env.OKF_DATA = path.join(dir, "data");
  process.env.OKF_REFRESH_SECONDS = "5";
  await currentLibrary();
  now = Date.now();
});

afterEach(() => {
  configureReading(usual);
  resetLibrary();
  vi.restoreAllMocks();
  process.env = { ...environment };
  cleanUp();
});

it("serves the last version while the new one is built, then changes all of it", async () => {
  const first = await currentLibrary();
  hold();
  await zip("Polish it.");
  writeFiles(dir, { "bundles/more/index.md": "# More\n" });
  later(5001);
  expect(await currentLibrary()).toBe(first);
  await vi.waitFor(() => expect(held).toHaveLength(1));
  expect(buildingSince()).not.toBeNull();
  // State, index and files are all those of before.
  expect(await currentLibrary()).toBe(first);
  expect(listBundles().map((b) => b.slug)).toEqual(first.bundles.map((b) => b.slug));
  expect(search("wipe", {}, 10, 0)?.total).toBe(1);
  expect(fs.readFileSync(careFile(), "utf8")).toContain("Wipe it.");
  held[0].go();
  await vi.waitFor(async () => expect(await currentLibrary()).not.toBe(first));
  const second = await currentLibrary();
  expect(buildingSince()).toBeNull();
  expect(second.bundles.map((b) => b.slug)).toContain("more");
  expect(listBundles()).toEqual(second.bundles);
  expect(search("wipe", {}, 10, 0)?.total).toBe(0);
  expect(fs.readFileSync(careFile(), "utf8")).toContain("Polish it.");
  // Many requests, one build.
  expect(held).toHaveLength(1);
});

it("keeps the files of the last version for the requests that began with it", async () => {
  const before = careFile();
  await zip("Polish it.");
  later(5001);
  await currentLibrary();
  expect(careFile()).not.toBe(before);
  expect(fs.readFileSync(before, "utf8")).toContain("Wipe it.");
  expect(states()).toHaveLength(2);
  // Later they go, although no new index is built.
  later(RETAIN_MS + 1);
  expect((await currentLibrary()).run?.built).toBe(false);
  expect(states()).toHaveLength(1);
  expect(fs.readFileSync(careFile(), "utf8")).toContain("Polish it.");
});

it("keeps the last version when a build fails, says so and tries again", async () => {
  const first = await currentLibrary();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  hold();
  await zip("Polish it.");
  later(5001);
  await currentLibrary();
  await vi.waitFor(() => expect(held).toHaveLength(1));
  held[0].fail(new Error("no space"));
  await vi.waitFor(async () =>
    expect((await currentLibrary()).run?.failure?.error).toBe("no space"),
  );
  const failed = await currentLibrary();
  expect({ ...failed, run: null }).toEqual({ ...first, run: null });
  expect(fs.readFileSync(careFile(), "utf8")).toContain("Wipe it.");
  configureReading(usual);
  later(5001);
  const again = await currentLibrary();
  expect(again.run).toMatchObject({ built: true, failure: null });
  expect(search("polish", {}, 10, 0)?.total).toBe(1);
});

it("reads a change of the admin made during a build after that build", async () => {
  hold();
  writeFiles(dir, { "bundles/notes/two.md": page("Two", "Text.") });
  later(5001);
  await currentLibrary();
  await vi.waitFor(() => expect(held).toHaveLength(1));
  const file = path.join(dir, "data", "library.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  fs.writeFileSync(file, JSON.stringify({ ...data, title: "Changed" }));
  const change = readChange();
  held[0].go();
  await change;
  expect((await currentLibrary()).title).toBe("Changed");
  expect(pageByRoute("notes", "two")?.title).toBe("Two");
  // The change of the title needed no second index.
  expect(held).toHaveLength(1);
});

it("answers several who ask to read now with one new index", async () => {
  hold();
  const asked = [readNow(), readNow(), readChange()];
  await vi.waitFor(() => expect(held).toHaveLength(1));
  held[0].go();
  const [a, b] = await Promise.all(asked);
  expect(a).toBe(b);
  expect(a?.run).toMatchObject({ built: true, failure: null });
  expect(held).toHaveLength(1);
});
