import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import yazl from "yazl";
import { mediaHrefOf, pageHrefOf } from "@okfmono/okf-index/config";
import { ALL_EXTENSIONS } from "@okfmono/okf/extensions";
import { bundleMaps } from "@okfmono/okf-index/maps";
import { extensionOn, pageByRoute } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleView } from "@okfmono/okf-index/view";
import { pluginOrigin } from "@okfmono/okf-next/plugins-route";
import { syncSourceState } from "@okfmono/okf-next/sync-route";
import {
  bundleAddress,
  folderAddress,
  localGraphAddress,
  pageGraphAddress,
  pageGraphParam,
  mediaAddress,
  pageAddress,
} from "../src/lib/addresses";
import { NotConfigured, readConfig } from "../src/lib/config";
import { FOLDER_LIMITS, FolderTree, checkFolders, outlineFolders } from "../src/lib/folders";
import { shortTitle } from "../src/lib/short-title";
import { imageType } from "../src/lib/images";
import { type LibraryState, currentLibrary, readNow, resetLibrary } from "../src/lib/library";
import { featureKey, readFeatured, setFeatured } from "../src/lib/featured";
import { mapEntry } from "../src/lib/map-entry";
import { loadLibrary, onlyBundle } from "../src/lib/load";
import { loadPlugins, marketplaceOf } from "../src/lib/plugins";
import { reviewPage } from "../src/lib/release-admin";
import { releaseFile, withReleases } from "../src/lib/release-store";
import { approveAll } from "./plugin-approve";
import { contract } from "../src/lib/contract";
import { iconHeightNow, readIconHeight, setIconHeight } from "../src/lib/display";
import {
  ExtensionRejected,
  extensionActive,
  featureActive,
  initialSwitches,
  readExtensions,
  readSwitches,
  switchExtension,
} from "../src/lib/extensions";
import {
  FOLDER_IMAGES,
  FolderRejected,
  createFolder,
  deleteFolder,
  moveFolder,
  removeFolderBundle,
  removeFolderImage,
  describeFolder,
  renameFolder,
  setFolderBundles,
  setFolderImage,
  setFolderLayout,
  setLibraryTitle,
  storedFolders,
} from "../src/lib/folder-store";
import { parseLibraryFile } from "../src/lib/library-file";
import { readScope } from "../src/lib/search-scope";
import {
  SourceRejected,
  deleteSource,
  saveSource,
  seeded,
  storedSources,
} from "../src/lib/store";
import { FIXTURES, cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/**
 * The library without a browser: its configuration, the library file with
 * its sources and folders, the tree of folders, the addresses, and how it
 * reads its sources and builds the index anew when one changes.
 */

const env = { ...process.env };
afterEach(() => {
  process.env = { ...env };
  vi.restoreAllMocks();
  resetLibrary();
});
afterAll(() => cleanUp());

describe("the configuration", () => {
  it("needs the path of the library file while the data directory holds no library", () => {
    const data = tempDir("bundle-viewer-config");
    expect(() => readConfig({ OKF_DATA: data })).toThrow(NotConfigured);
    expect(() => readConfig({ OKF_LIBRARY: " ", OKF_DATA: data })).toThrow(NotConfigured);
    fs.writeFileSync(path.join(data, "library.json"), "{}");
    expect(readConfig({ OKF_DATA: data })).toMatchObject({
      file: path.join(data, "library.json"),
      seed: null,
    });
  });

  it("takes one bundle in place of a library file", () => {
    const data = tempDir("bundle-viewer-one");
    expect(readConfig({ OKF_BUNDLE: "handbook.zip", OKF_DATA: data })).toMatchObject({
      seed: null,
      bundle: path.resolve("handbook.zip"),
    });
    expect(
      readConfig({ OKF_LIBRARY: "lib.json", OKF_BUNDLE: "handbook", OKF_DATA: data }),
    ).toMatchObject({ seed: null, bundle: path.resolve("handbook") });
  });

  it("takes a data directory and a time between two looks", () => {
    const c = readConfig({ OKF_LIBRARY: "lib.json", OKF_DATA: "/srv/data" });
    expect(c).toEqual({
      file: path.resolve("/srv/data/library.json"),
      seed: path.resolve("lib.json"),
      bundle: null,
      rules: null,
      data: path.resolve("/srv/data"),
      refreshMs: 60_000,
    });
    expect(readConfig({ OKF_LIBRARY: "x", OKF_REFRESH_SECONDS: "1" }).refreshMs).toBe(5000);
    expect(readConfig({ OKF_LIBRARY: "x", OKF_REFRESH_SECONDS: "300" }).refreshMs).toBe(
      300_000,
    );
    expect(readConfig({ OKF_LIBRARY: "x", OKF_REFRESH_SECONDS: "soon" }).refreshMs).toBe(
      60_000,
    );
  });
});

describe("the library file", () => {
  it("reads title, sources and folders", () => {
    const file = parseLibraryFile(
      JSON.stringify({
        title: "  Ours ",
        sources: [{ id: "a", kind: "directory", directory: "bundles", layout: "collection" }],
        folders: [{ id: "f", name: "F", bundles: ["x", "x", " y "] }],
      }),
    );
    expect(file.errors).toEqual([]);
    expect(file.title).toBe("Ours");
    expect(file.sources).toHaveLength(1);
    expect(file.folders).toEqual([
      { id: "f", name: "F", parent: null, image: null, bundles: ["x", "y"] },
    ]);
  });

  it("names what is wrong and reads the rest", () => {
    expect(parseLibraryFile("{").errors).toEqual(["The library file is not JSON."]);
    expect(parseLibraryFile("[]").errors).toEqual(["The library file is a JSON object."]);
    const file = parseLibraryFile(
      JSON.stringify({
        extra: 1,
        sources: [
          { id: "a", kind: "zip", file: "a.zip" },
          { id: "B", kind: "zip", file: "b.zip" },
        ],
      }),
    );
    expect(file.sources.map((s) => s.id)).toEqual(["a"]);
    expect(file.errors).toHaveLength(2);
    expect(file.errors[0]).toMatch(/unknown field extra/);
    expect(parseLibraryFile("{}").errors[0]).toMatch(/needs the list "sources"/);
  });

  it("cannot be taken at all when it is not an object with a list of sources", () => {
    expect(parseLibraryFile("{").unusable).toBe("The library file is not JSON.");
    expect(parseLibraryFile("[]").unusable).toBe("The library file is a JSON object.");
    expect(parseLibraryFile('{"sources": {}}').unusable).toMatch(/needs the list "sources"/);
    expect(parseLibraryFile('{"sources": []}').unusable).toBeNull();
    expect(parseLibraryFile('{"sources": [{"id": "B"}]}').unusable).toBeNull();
  });
});

describe("compact manual titles", () => {
  it("uses only an explicit single-line publisher title", () => {
    expect(shortTitle({ "x-okf-viewer-short-title": " Fina S1 " })).toBe("Fina S1");
    expect(shortTitle({ "x-okf-viewer-short-title": "a\nb" })).toBeUndefined();
    expect(shortTitle({ title: "Manual S2" })).toBeUndefined();
  });
});
describe("the folders", () => {
  it("accepts a short folder description and rejects multiline input", () => {
    const { folders, errors } = checkFolders([
      { id: "a", name: "One", description: "  Manuals  " },
      { id: "b", name: "Two", description: "line\nbreak" },
    ]);
    expect(folders.map((f) => f.description)).toEqual(["Manuals"]);
    expect(errors).toHaveLength(1);
  });
  it("give their layout to subfolders and bundles, the nearest one first", () => {
    const { folders, errors } = checkFolders([
      { id: "a", name: "A", layout: " hippo " },
      { id: "b", name: "B", parent: "a", bundles: ["lamp"] },
      { id: "c", name: "C", parent: "b", layout: "cortex", bundles: ["notes"] },
      { id: "d", name: "D", parent: "a", layout: "gone", bundles: ["acme"] },
      { id: "e", name: "E", bundles: ["lamp", "loose"] },
      { id: "f", name: "F", layout: "No layout" },
    ]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("layout: the identifier of a layout.");
    const tree = new FolderTree(folders, new Set(["lamp", "notes", "acme", "loose"]));
    const known = (l: string) => l !== "gone";
    expect(["a", "b", "c", "d", "e", "x"].map((id) => tree.layoutOf(id, known))).toEqual([
      "hippo",
      "hippo",
      "cortex",
      "hippo",
      null,
      null,
    ]);
    expect(["lamp", "notes", "loose"].map((s) => tree.layoutOfBundle(s, known))).toEqual([
      "hippo",
      "cortex",
      null,
    ]);
  });
  it("keep three levels, unique ids and unique names among siblings", () => {
    const { folders, errors } = checkFolders([
      { id: "a", name: "A" },
      { id: "b", name: "B", parent: "a" },
      { id: "c", name: "C", parent: "b" },
      { id: "d", name: "D", parent: "c" },
      { id: "e", name: "E", parent: "d" },
      { id: "a", name: "Again" },
      { id: "x", name: "a" },
      { id: "o", name: "O", parent: "nowhere" },
      { id: "p", name: "P", parent: "q" },
      { id: "q", name: "Q", parent: "p" },
      { id: "i", name: "I", image: "cover.gif" },
      { id: "j", name: "J", colour: "red" },
      { id: "k", name: "" },
    ]);
    expect(folders.map((f) => f.id)).toEqual(["a", "b", "c"]);
    expect(errors.join("\n")).toMatch(/"d" lies deeper than 3 levels/);
    expect(errors.join("\n")).toMatch(/"e" lies below a folder that is left out/);
    expect(errors.join("\n")).toMatch(/id "a" stands more than once/);
    expect(errors.join("\n")).toMatch(/"a" and "x" have the same name/);
    expect(errors.join("\n")).toMatch(/"o" names the parent "nowhere"/);
    expect(errors.join("\n")).toMatch(/"p" lies in a circle/);
    expect(errors.join("\n")).toMatch(/"i" is invalid \(image/);
    expect(errors.join("\n")).toMatch(/"j" is invalid \(colour/);
    expect(errors.join("\n")).toMatch(/"k" is invalid \(name/);
    expect(checkFolders(undefined)).toEqual({ folders: [], errors: [] });
    expect(checkFolders({}).errors).toEqual(['"folders" is a list.']);
  });

  it("may be written as an outline, with ids from their names", () => {
    const outline = [
      {
        name: "Maschinen & Geräte",
        image: "covers/m.png",
        bundles: ["fina-s1"],
        folders: [
          { name: "Lampen", bundles: ["lamp"], folders: [{ name: "Alt" }] },
          { id: "lampen", name: "Taken" },
        ],
      },
      { id: "flat", name: "Flat" },
      { id: "below", name: "Below", parent: "flat" },
      { name: "Odd", folders: "none" },
      7,
    ];
    expect(outlineFolders(outline)).toEqual([
      {
        id: "maschinen-gerate",
        name: "Maschinen & Geräte",
        image: "covers/m.png",
        bundles: ["fina-s1"],
      },
      { id: "lampen-2", name: "Lampen", parent: "maschinen-gerate", bundles: ["lamp"] },
      { id: "alt", name: "Alt", parent: "lampen-2" },
      { id: "lampen", name: "Taken", parent: "maschinen-gerate" },
      { id: "flat", name: "Flat" },
      { id: "below", name: "Below", parent: "flat" },
      { id: "odd", name: "Odd", folders: "none" },
      7,
    ]);
    const { folders, errors } = checkFolders(outlineFolders(outline));
    expect(folders.map((f) => f.id)).toEqual([
      "maschinen-gerate",
      "lampen-2",
      "alt",
      "lampen",
      "flat",
      "below",
    ]);
    expect(errors.join("\n")).toMatch(/"odd" is invalid \(folders: a list of folders/);
    // A subfolder of a folder that cannot get an id is left out, not lifted up.
    expect(
      checkFolders(outlineFolders([{ name: " ", folders: [{ name: "Kid" }] }])).folders,
    ).toEqual([]);
    expect(outlineFolders(undefined)).toBeUndefined();
    expect(
      parseLibraryFile(JSON.stringify({ sources: [], folders: outline })).folders,
    ).toHaveLength(6);
  });

  it("stop at the limit", () => {
    const many = Array.from({ length: FOLDER_LIMITS.count + 1 }, (_, i) => ({
      id: `f${i}`,
      name: `F${i}`,
    }));
    const { folders, errors } = checkFolders(many);
    expect(folders).toHaveLength(FOLDER_LIMITS.count);
    expect(errors).toHaveLength(1);
  });

  it("form a tree against the bundles of the index", () => {
    const { folders } = checkFolders([
      { id: "m", name: "Machines" },
      { id: "l", name: "Lamps", parent: "m", bundles: ["lamp", "gone"] },
      { id: "k", name: "Kettles", parent: "m", bundles: ["kettle"] },
      { id: "g", name: "Garden", bundles: ["lamp"] },
    ]);
    const tree = new FolderTree(folders, new Set(["lamp", "kettle", "loose"]));
    expect(tree.roots().map((f) => f.id)).toEqual(["g", "m"]);
    expect(tree.under("m").map((f) => f.id)).toEqual(["k", "l"]);
    expect(tree.bundles("l")).toEqual(["lamp"]);
    expect([...tree.deepBundles("m")].sort()).toEqual(["kettle", "lamp"]);
    expect(tree.path("l").map((f) => f.name)).toEqual(["Machines", "Lamps"]);
    expect(tree.of("lamp").map((f) => f.id)).toEqual(["l", "g"]);
    expect(tree.loose(["lamp", "kettle", "loose"])).toEqual(["loose"]);
    expect(tree.orphans()).toEqual([{ folder: tree.get("l"), slugs: ["gone"] }]);
    expect(tree.get("nope")).toBeNull();
  });
});

describe("the addresses", () => {
  it("name the bundle", () => {
    // The start page of the bundle; its root page is read under /read.
    expect(bundleAddress("lamp")).toBe("/bundles/lamp");
    expect(pageAddress("lamp", "")).toBe("/bundles/lamp/read");
    expect(pageAddress("lamp", "guide/set up", "a b")).toBe(
      "/bundles/lamp/read/guide/set%20up#a%20b",
    );
    expect(mediaAddress("lamp", "images/a b.png", "v1")).toBe(
      "/media/lamp/images/a%20b.png?v=v1",
    );
    expect(localGraphAddress("lamp", "ab")).toBe("/api/graph?bundle=lamp&page=ab");
    expect(pageGraphAddress("lamp", "guide/care", "page")).toBe(
      "/bundles/lamp/read/guide/care?graph=page",
    );
    expect(pageGraphAddress("lamp", "", "bundle", "maps/a b")).toBe(
      "/bundles/lamp/read?map=maps%2Fa%20b&graph=bundle",
    );
    expect(pageGraphParam({ graph: ["bundle", "page"] })).toBe("bundle");
    expect(pageGraphParam({ graph: "other" })).toBeNull();
    expect(folderAddress("machines")).toBe("/folders/machines");
  });
});

describe("the type of a cover image", () => {
  it("comes from its first bytes", () => {
    expect(imageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(imageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
      "image/png",
    );
    expect(imageType(Buffer.from("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
    expect(imageType(Buffer.from("<svg xmlns="))).toBeNull();
  });
});

async function zipOf(file: string, entries: Record<string, string>): Promise<void> {
  const zip = new yazl.ZipFile();
  for (const [name, text] of Object.entries(entries)) zip.addBuffer(Buffer.from(text), name);
  zip.end();
  await new Promise<void>((resolve, reject) =>
    zip.outputStream.pipe(fs.createWriteStream(file)).on("close", resolve).on("error", reject),
  );
}

/** A library with a directory of bundles, a zip file and folders, in a temporary directory. */
async function library(): Promise<string> {
  const dir = tempDir("bundle-viewer");
  fs.cpSync(path.join(FIXTURES, "okf-acme-retail"), path.join(dir, "bundles", "acme"), {
    recursive: true,
  });
  writeFiles(dir, {
    "bundles/notes/index.md": '---\nokf_version: "0.3"\ntitle: Notes\n---\n\n* [One](one.md)\n',
    "bundles/notes/one.md": "---\ntype: Note\ntitle: One\n---\n\nThe zebrafinch note.\n",
    "covers/c.png": "\x89PNG\r\n\x1a\n",
  });
  await zipOf(path.join(dir, "lamp.zip"), {
    "index.md": '---\nokf_version: "0.3"\ntitle: Lamp\n---\n\n* [Care](care.md)\n',
    "care.md": "---\ntype: Task\ntitle: Care\n---\n\nWipe the lamp.\n",
  });
  fs.writeFileSync(
    path.join(dir, "library.json"),
    JSON.stringify({
      title: "Test library",
      sources: [
        { id: "shelf", kind: "directory", directory: "bundles", layout: "collection" },
        { id: "lamp", kind: "zip", file: "lamp.zip" },
      ],
      folders: [
        { id: "work", name: "Work", image: "covers/c.png", bundles: ["acme"] },
        { id: "home", name: "Home", image: "covers/missing.png", bundles: ["lamp"] },
      ],
    }),
  );
  process.env.OKF_LIBRARY = path.join(dir, "library.json");
  process.env.OKF_DATA = path.join(dir, "data");
  process.env.OKF_REFRESH_SECONDS = "5";
  return dir;
}

describe("the library", () => {
  it("keeps the featured bundle by source and directory even when slugs change", async () => {
    await library();
    const state = await currentLibrary();
    const featuredOf = (library: LibraryState) => readFeatured(library)?.bundle ?? null;
    const lamp = state.bundles.find((b) => b.slug === "lamp")!;
    expect(featuredOf(state)).toBeNull();
    expect(setFeatured(state, featureKey(lamp))).toBe(true);
    expect(setFeatured(state, "unknown")).toBe(false);
    expect(featuredOf(state)).toEqual(lamp);
    const moved = { ...lamp, slug: "lamp-2" };
    const reused = { ...lamp, directory: "another/lamp" };
    expect(featuredOf({ ...state, bundles: [reused, moved] })).toEqual(moved);
    expect(featuredOf({ ...state, bundles: [reused] })).toBeNull();
    expect(setFeatured(state, "")).toBe(true);
    expect(featuredOf(state)).toBeNull();
  });

  it("features a map of a bundle, and nothing once the map or its extension is gone", async () => {
    const dir = await library();
    writeFiles(dir, {
      "bundles/notes/tour.md":
        "---\ntype: OKF-Map\ntitle: Tour\ndescription: In order.\n---\n\n* [One](one.md)\n",
    });
    const state = await currentLibrary();
    const notes = state.bundles.find((b) => b.slug === "notes")!;
    const [tour] = bundleMaps("notes");
    expect(setFeatured(state, featureKey(notes, tour))).toBe(true);
    expect(readFeatured(state)).toEqual({ bundle: notes, map: tour });
    // The bundle and its map are two choices.
    expect(featureKey(notes, tour)).not.toBe(featureKey(notes));
    // A page that is no map, a missing page and a map of another bundle are refused.
    expect(setFeatured(state, `${featureKey(notes)}/one`)).toBe(false);
    expect(setFeatured(state, `${featureKey(notes)}/`)).toBe(false);
    const lamp = state.bundles.find((b) => b.slug === "lamp")!;
    expect(setFeatured(state, featureKey(lamp, tour))).toBe(false);
    expect(readFeatured(state)?.map).toEqual(tour);
    // Who does not see the bundle does not see its map in focus.
    expect(readFeatured({ ...state, bundles: [lamp] })).toBeNull();
    // It opens at its first page, with the map as the contents.
    expect(mapEntry(bundleView(notes), tour)).toEqual({
      description: "In order.",
      pages: 1,
      href: "/bundles/notes/read/one?map=tour",
    });
    switchExtension(readConfig(), "maps", false);
    expect(readFeatured(await readNow())).toBeNull();
    switchExtension(readConfig(), "maps", true);
    expect(readFeatured(await readNow())?.map?.title).toBe("Tour");
    fs.rmSync(path.join(dir, "bundles/notes/tour.md"));
    expect(readFeatured(await readNow())).toBeNull();
  });

  it("reads every source, relative to the library file", async () => {
    await library();
    const state = await currentLibrary();
    expect(state.errors).toEqual([]);
    expect(state.title).toBe("Test library");
    expect(state.bundles.map((b) => b.slug).sort()).toEqual(["acme", "lamp", "notes"]);
    expect(state.results.map((r) => r.error)).toEqual([null, null]);
    expect(state.folders.map((f) => f.id)).toEqual(["work", "home"]);
    // Only a cover image that exists is served; the other folder shows the photo.
    expect([...state.images.keys()]).toEqual(["work"]);
    expect(pageHrefOf("acme", "metrics/revenue")).toBe("/bundles/acme/read/metrics/revenue");
    expect(mediaHrefOf("lamp", "a.png", "v")).toBe("/media/lamp/a.png?v=v");
    expect(search("wipe", {}, 10, 0)?.hits.map((h) => h.title)).toEqual(["Care"]);
    expect(search("zebrafinch", { bundles: new Set(["acme"]) }, 10, 0)?.total).toBe(0);
    expect(search("zebrafinch", { bundles: new Set(["notes"]) }, 10, 0)?.total).toBe(1);
  });

  it("builds the index anew when a source changed, not when only the folders did", async () => {
    const dir = await library();
    const first = await currentLibrary();
    const now = Date.now();
    // The folders change: a new state without a new index.
    const file = path.join(dir, "data", "library.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    data.folders.push({ id: "more", name: "More" });
    fs.writeFileSync(file, JSON.stringify(data));
    vi.spyOn(Date, "now").mockReturnValue(now + 5001);
    const second = await currentLibrary();
    expect(second.folders.map((f) => f.id)).toContain("more");
    expect(second.builtAt).toBe(first.builtAt);
    // A bundle changes: a new index.
    writeFiles(dir, { "bundles/notes/two.md": "---\ntype: Note\ntitle: Two\n---\n\nText.\n" });
    vi.spyOn(Date, "now").mockReturnValue(now + 10_002);
    const third = await currentLibrary();
    expect(third.builtAt).not.toBe(first.builtAt);
    expect(pageByRoute("notes", "two")?.title).toBe("Two");
  });

  it("keeps the last state when the library goes away", async () => {
    const dir = await library();
    const first = await currentLibrary();
    fs.rmSync(path.join(dir, "library.json"));
    fs.rmSync(path.join(dir, "data", "library.json"));
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    const second = await currentLibrary();
    expect(second.bundles).toEqual(first.bundles);
    expect(second.errors[0]).toMatch(/cannot be read: ENOENT/);
    expect(second.run?.failure?.error).toMatch(/cannot be read: ENOENT/);
  });

  it("keeps the last state, its index and the fetched sources when the file is broken", async () => {
    const dir = await library();
    const first = await currentLibrary();
    const storage = path.join(dir, "data", "storage");
    const stored = fs.readdirSync(storage, { recursive: true });
    fs.writeFileSync(path.join(dir, "data", "library.json"), '{"sources": [');
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    const second = await currentLibrary();
    expect(second.bundles).toEqual(first.bundles);
    expect(second.sources).toEqual(first.sources);
    expect(second.errors).toEqual(["The library file is not JSON."]);
    expect(second.run?.failure?.error).toBe("The library file is not JSON.");
    expect(search("wipe", {}, 10, 0)?.total).toBe(1);
    expect(fs.readdirSync(storage, { recursive: true })).toEqual(stored);
    // "Read now" fails the same way and keeps the index.
    const third = await readNow();
    expect(third.run?.failure?.error).toBe("The library file is not JSON.");
    expect(third.bundles).toEqual(first.bundles);
  });

  it("takes a list of sources that is empty on purpose", async () => {
    const dir = await library();
    await currentLibrary();
    fs.writeFileSync(path.join(dir, "data", "library.json"), '{"sources": []}');
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    const state = await currentLibrary();
    expect(state.errors).toEqual([]);
    expect(state.run?.failure).toBeNull();
    expect(state.bundles).toEqual([]);
    expect(search("wipe", {}, 10, 0)?.total).toBe(0);
  });

  it("reads a source that cannot be fetched from its last state and says so", async () => {
    const dir = await library();
    await currentLibrary();
    fs.rmSync(path.join(dir, "lamp.zip"));
    const state = await readNow();
    const lamp = state.results.find((r) => r.source.id === "lamp")!;
    expect(lamp.error).toMatch(/lamp\.zip/);
    expect(lamp.version).not.toBeNull();
    expect(syncSourceState(lamp)).toBe("cached");
    expect(state.run?.failure).toBeNull();
    expect(state.bundles.map((b) => b.slug)).toContain("lamp");
    expect(search("wipe", {}, 10, 0)?.total).toBe(1);
  });

  it("is read now on request, and the index built anew although nothing changed", async () => {
    await library();
    const first = await currentLibrary();
    expect(first.run).toMatchObject({ built: true, failure: null });
    const again = await readNow();
    expect(again.run).toMatchObject({ built: true, failure: null });
    expect(again.bundles).toEqual(first.bundles);
  });

  it("without a library file is empty and says why", async () => {
    process.env.OKF_LIBRARY = path.join(tempDir("bundle-viewer-none"), "missing.json");
    process.env.OKF_DATA = tempDir("bundle-viewer-data");
    const state = await currentLibrary();
    expect(state.bundles).toEqual([]);
    expect(state.errors[0]).toMatch(/cannot be read/);
  });

  it("without configuration throws", async () => {
    delete process.env.OKF_LIBRARY;
    await expect(currentLibrary()).rejects.toThrow(NotConfigured);
  });
});

describe("the library in the data directory", () => {
  it("is seeded once from the library file, with its paths made absolute", async () => {
    const dir = await library();
    const first = await currentLibrary();
    const stored = JSON.parse(fs.readFileSync(path.join(dir, "data", "library.json"), "utf8"));
    expect(stored.sources[0].directory).toBe(path.join(dir, "bundles"));
    expect(stored.sources[1].file).toBe(path.join(dir, "lamp.zip"));
    expect(stored.folders[0].image).toBe(path.join(dir, "covers/c.png"));
    // A later change of the seed has no effect.
    fs.writeFileSync(path.join(dir, "library.json"), JSON.stringify({ sources: [] }));
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    expect((await currentLibrary()).bundles).toEqual(first.bundles);
  });

  it("is seeded from the one bundle of OKF_BUNDLE, which the start page opens", async () => {
    const dir = await library();
    delete process.env.OKF_LIBRARY;
    process.env.OKF_BUNDLE = path.join(dir, "lamp.zip");
    process.env.OKF_DATA = path.join(dir, "zip-data");
    const zip = await loadLibrary();
    expect(zip.state === "ready" && zip.library.bundles.map((b) => b.slug)).toEqual(["lamp"]);
    expect(onlyBundle(zip)).toBe("lamp");
    const stored = JSON.parse(
      fs.readFileSync(path.join(dir, "zip-data", "library.json"), "utf8"),
    );
    expect(stored).toEqual({
      sources: [{ id: "bundle", kind: "zip", file: path.join(dir, "lamp.zip") }],
      folders: [],
    });
    resetLibrary();
    process.env.OKF_BUNDLE = path.join(dir, "bundles", "acme");
    process.env.OKF_DATA = path.join(dir, "directory-data");
    expect(onlyBundle(await loadLibrary())).toBe("acme");
  });

  it("opens no bundle at once with several bundles or with folders", async () => {
    await library();
    expect(onlyBundle(await loadLibrary())).toBeNull();
    const dir = tempDir("bundle-viewer-folder");
    writeFiles(dir, {
      "one/index.md": '---\nokf_version: "0.3"\ntitle: One\n---\n\nText.\n',
      "library.json": JSON.stringify({
        sources: [{ id: "one", kind: "directory", directory: "one", layout: "bundle" }],
        folders: [{ id: "shelf", name: "Shelf", bundles: ["one"] }],
      }),
    });
    resetLibrary();
    process.env.OKF_LIBRARY = path.join(dir, "library.json");
    process.env.OKF_DATA = path.join(dir, "data");
    const loaded = await loadLibrary();
    expect(loaded.state === "ready" && loaded.library.bundles.length).toBe(1);
    expect(onlyBundle(loaded)).toBeNull();
  });

  it("is seeded from a directory of bundles, and anew when the path changes", async () => {
    const dir = await library();
    delete process.env.OKF_LIBRARY;
    process.env.OKF_BUNDLE = path.join(dir, "bundles");
    const shelf = await loadLibrary();
    expect(shelf.state === "ready" && shelf.library.bundles.map((b) => b.slug).sort()).toEqual([
      "acme",
      "notes",
    ]);
    expect(onlyBundle(shelf)).toBeNull();
    const data = path.join(dir, "data");
    expect(JSON.parse(fs.readFileSync(path.join(data, "library-seed.json"), "utf8"))).toEqual({
      kind: "bundle",
      path: path.join(dir, "bundles"),
    });
    // Another path: the library is seeded anew, the old one kept.
    resetLibrary();
    process.env.OKF_BUNDLE = path.join(dir, "bundles", "notes");
    expect(onlyBundle(await loadLibrary())).toBe("notes");
    expect(
      JSON.parse(fs.readFileSync(path.join(data, "library.previous.json"), "utf8")).sources[0]
        .layout,
    ).toBe("collection");
    // The library file seeds it anew too; its outline of folders becomes the flat list.
    const raw = JSON.parse(fs.readFileSync(path.join(dir, "library.json"), "utf8"));
    raw.folders = [{ name: "Everything", folders: [{ name: "Lamps", bundles: ["lamp"] }] }];
    fs.writeFileSync(path.join(dir, "library.json"), JSON.stringify(raw));
    resetLibrary();
    delete process.env.OKF_BUNDLE;
    process.env.OKF_LIBRARY = path.join(dir, "library.json");
    expect((await currentLibrary()).folders.map((f) => [f.id, f.parent])).toEqual([
      ["everything", null],
      ["lamps", "everything"],
    ]);
    const stored = JSON.parse(fs.readFileSync(path.join(data, "library.json"), "utf8"));
    expect(stored.folders[1]).toEqual({
      name: "Lamps",
      bundles: ["lamp"],
      id: "lamps",
      parent: "everything",
    });
  });

  it("keeps a library without a note of its seed, whatever the seed", async () => {
    const dir = await library();
    await currentLibrary();
    fs.rmSync(path.join(dir, "data", "library-seed.json"));
    resetLibrary();
    delete process.env.OKF_LIBRARY;
    process.env.OKF_BUNDLE = path.join(dir, "lamp.zip");
    expect((await currentLibrary()).title).toBe("Test library");
    expect(fs.existsSync(path.join(dir, "data", "library.previous.json"))).toBe(false);
  });

  it("keeps faulty entries of the seed, so that they are named", () => {
    const text = seeded(
      JSON.stringify({ sources: [{ id: "Bad", kind: "zip", file: "a.zip" }], folders: [1] }),
      "/base",
    );
    expect(JSON.parse(text)).toEqual({
      sources: [{ id: "Bad", kind: "zip", file: path.resolve("/base/a.zip") }],
      folders: [1],
    });
    expect(seeded("{", "/base")).toBe("{");
  });

  it("takes Git sources from the admin and keeps every other field", async () => {
    const dir = await library();
    await currentLibrary();
    const config = readConfig();
    const file = path.join(dir, "data", "library.json");
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    raw.folders.push({ id: "Bad Id", name: "Faulty" });
    fs.writeFileSync(file, JSON.stringify(raw));
    saveSource(config, "git", "docs", {
      url: " https://example.org/docs.git ",
      ref: "",
      path: "/guides/",
      layout: "collection",
      tokenVariable: "OKF_SOURCE_DOCS",
    });
    const after = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(after.folders).toEqual(raw.folders);
    expect(after.title).toBe("Test library");
    expect(after.sources[2]).toEqual({
      id: "docs",
      kind: "git",
      url: "https://example.org/docs.git",
      path: "guides",
      layout: "collection",
      tokenVariable: "OKF_SOURCE_DOCS",
    });
    expect(storedSources(config).sources.map((s) => s.id)).toEqual(["shelf", "lamp", "docs"]);
    deleteSource(config, "lamp");
    expect(storedSources(config).sources.map((s) => s.id)).toEqual(["shelf", "docs"]);
    // A web service has an address and a token only; the kind of a source stays.
    const service = { url: "https://example.org/okf/bundles", tokenVariable: "" };
    expect(saveSource(config, "service", "notes", service)).toEqual({
      id: "notes",
      kind: "service",
      url: service.url,
    });
    expect(() => saveSource(config, "service", "docs", service)).toThrow(SourceRejected);
    expect(() => saveSource(config, "service", "x", { ...service, layout: "bundle" })).toThrow(
      "layout",
    );
  });

  it("refuses what does not hold and leaves the file as it is", async () => {
    const dir = await library();
    await currentLibrary();
    const config = readConfig();
    const file = path.join(dir, "data", "library.json");
    const git = { url: "https://example.org/x.git", layout: "bundle" };
    const refused = (run: () => unknown) => {
      try {
        run();
      } catch (error) {
        return error instanceof SourceRejected ? error.status : error;
      }
      return null;
    };
    expect(refused(() => saveSource(config, "git", "Bad Id", git))).toBe(400);
    expect(
      refused(() => saveSource(config, "git", "x", { ...git, url: "https://u:p@h/x" })),
    ).toBe(400);
    expect(
      refused(() =>
        saveSource(config, "git", "x", { ...git, tokenVariable: "OKF_AUTH_SECRET" }),
      ),
    ).toBe(400);
    expect(refused(() => saveSource(config, "git", "shelf", git))).toBe(409);
    expect(refused(() => deleteSource(config, "nothing"))).toBe(404);
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    raw.sources.push({ id: "broken" });
    fs.writeFileSync(file, JSON.stringify(raw));
    expect(storedSources(config).errors).toHaveLength(1);
    expect(refused(() => saveSource(config, "git", "x", git))).toBe(409);
    expect(refused(() => deleteSource(config, "shelf"))).toBe(409);
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual(raw);
  });
});

describe("the folders in the data directory", () => {
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const status = (run: () => unknown) => {
    try {
      run();
    } catch (error) {
      return error instanceof FolderRejected ? error.status : error;
    }
    return null;
  };

  async function ready() {
    const dir = await library();
    await currentLibrary();
    return { dir, config: readConfig() };
  }

  it("are created with an id from the name, renamed, moved and given bundles", async () => {
    const { config } = await ready();
    expect(createFolder(config, " Work! ", "")).toMatchObject({ id: "work-2", name: "Work!" });
    expect(status(() => createFolder(config, "work", ""))).toBe(409);
    const garden = createFolder(config, "Gärten & Höfe", "home");
    expect(garden).toMatchObject({ id: "garten-hofe", parent: "home" });
    renameFolder(config, "garten-hofe", "Gardens");
    expect(status(() => renameFolder(config, "garten-hofe", ""))).toBe(400);
    const described = () =>
      storedFolders(config).folders.find((f) => f.id === "garten-hofe")?.description;
    expect(describeFolder(config, "garten-hofe", "  Beds and yards. ")).toBe("Beds and yards.");
    expect(described()).toBe("Beds and yards.");
    expect(status(() => describeFolder(config, "garten-hofe", "x".repeat(241)))).toBe(400);
    expect(status(() => describeFolder(config, "garten-hofe", "a\nb"))).toBe(400);
    expect(status(() => describeFolder(config, "nothing", "X"))).toBe(404);
    expect(describeFolder(config, "garten-hofe", " ")).toBeNull();
    expect(described()).toBeUndefined();
    expect(status(() => moveFolder(config, "home", "garten-hofe"))).toBe(409);
    createFolder(config, "Deep", "garten-hofe");
    expect(status(() => createFolder(config, "Deeper", "deep"))).toBe(409);
    moveFolder(config, "garten-hofe", "");
    const known = new Set(["acme", "lamp", "notes"]);
    expect(setFolderBundles(config, "work", ["notes", "notes"], known)).toBe(1);
    expect(status(() => setFolderBundles(config, "work", ["gone"], known))).toBe(400);
    const folders = storedFolders(config).folders;
    expect(folders.find((f) => f.id === "garten-hofe")).toMatchObject({
      name: "Gardens",
      parent: null,
    });
    expect(folders.find((f) => f.id === "work")?.bundles).toEqual(["notes"]);
    expect(status(() => renameFolder(config, "nothing", "X"))).toBe(404);
  });

  it("take a layout that exists, and lose it again", async () => {
    const { config } = await ready();
    const known = (l: string) => l === "hippo";
    const stored = () => storedFolders(config).folders.find((f) => f.id === "work")?.layout;
    expect(setFolderLayout(config, "work", " hippo ", known)).toBe("hippo");
    expect(stored()).toBe("hippo");
    // Another change keeps it.
    renameFolder(config, "work", "Works");
    expect(stored()).toBe("hippo");
    expect(status(() => setFolderLayout(config, "work", "gone", known))).toBe(400);
    expect(setFolderLayout(config, "work", "", known)).toBeNull();
    expect(stored()).toBeUndefined();
  });

  it("set the title of the library, and remove it so that the name of the viewer applies", async () => {
    const { dir, config } = await ready();
    const file = path.join(dir, "data", "library.json");
    const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
    const folders = read().folders;
    expect(setLibraryTitle(config, "  House handbook ")).toBe("House handbook");
    expect(read()).toMatchObject({ title: "House handbook", folders });
    expect(parseLibraryFile(fs.readFileSync(file, "utf8")).title).toBe("House handbook");
    expect(status(() => setLibraryTitle(config, "x".repeat(121)))).toBe(400);
    expect(status(() => setLibraryTitle(config, "two\nlines"))).toBe(400);
    expect(setLibraryTitle(config, "   ")).toBeNull();
    expect("title" in read()).toBe(false);
    expect(read().folders).toEqual(folders);
    expect(parseLibraryFile(fs.readFileSync(file, "utf8")).title).toBeNull();
  });

  it("keep a bundle that left the library until it is removed, and faulty entries", async () => {
    const { dir, config } = await ready();
    const file = path.join(dir, "data", "library.json");
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    raw.folders[0].bundles.push("gone");
    raw.folders.push({ id: "Bad Id", name: "Faulty" });
    fs.writeFileSync(file, JSON.stringify(raw));
    setFolderBundles(config, "work", ["lamp"], new Set(["acme", "lamp", "notes"]));
    expect(storedFolders(config).folders[0].bundles).toEqual(["gone", "lamp"]);
    removeFolderBundle(config, "work", "gone");
    const after = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(after.folders[0].bundles).toEqual(["lamp"]);
    expect(after.folders.at(-1)).toEqual({ id: "Bad Id", name: "Faulty" });
    expect(after.sources).toEqual(raw.sources);
  });

  it("take a cover image of their own and lose it with the folder", async () => {
    const { dir, config } = await ready();
    expect(status(() => setFolderImage(config, "home", new Uint8Array()))).toBe(400);
    expect(status(() => setFolderImage(config, "home", new Uint8Array(20)))).toBe(400);
    expect(status(() => setFolderImage(config, "nothing", PNG))).toBe(404);
    setFolderImage(config, "home", PNG, new Date(1000));
    const images = path.join(dir, "data", FOLDER_IMAGES);
    expect(fs.readdirSync(images)).toEqual(["home-1000.png"]);
    setFolderImage(config, "home", PNG, new Date(2000));
    expect(fs.readdirSync(images)).toEqual(["home-2000.png"]);
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    expect((await currentLibrary()).images.get("home")?.file).toBe(
      path.join(images, "home-2000.png"),
    );
    removeFolderImage(config, "home");
    expect(fs.readdirSync(images)).toEqual([]);
    // An image the application did not store stays where it is.
    removeFolderImage(config, "work");
    expect(fs.existsSync(path.join(dir, "covers/c.png"))).toBe(true);
    setFolderImage(config, "home", PNG, new Date(3000));
    createFolder(config, "Below", "home");
    expect(deleteFolder(config, "home")).toBe(2);
    expect(storedFolders(config).folders.map((f) => f.id)).toEqual(["work"]);
    expect(fs.readdirSync(images)).toEqual([]);
  });
});

// Reading every example bundle takes seconds on a slow machine.
describe("the examples", { timeout: 30_000 }, () => {
  it("are one library of nineteen bundles in five folders, the bundles of the repository among them", async () => {
    process.env.OKF_LIBRARY = path.join(__dirname, "../../../examples/library.json");
    process.env.OKF_DATA = tempDir("bundle-viewer-examples");
    const state = await currentLibrary();
    expect(state.errors).toEqual([]);
    expect(state.bundles.map((b) => b.slug).sort()).toEqual([
      "developer-handbook",
      "faulty-okf",
      "faulty-okf-no-index",
      "faulty-scp",
      "faulty-scp-copy",
      "faulty-scp-root",
      "fina-s1",
      "fina-s1-scp",
      "fina-s1-scp-de",
      "fina-s2",
      "fina-s2-scp",
      "introducing-okf-viewer",
      "okf-acme-retail",
      "okf-review-skills",
      "okf-stackoverflow",
      "okf-structured-concept-profile",
      "okf-viewer-documentation",
      "okf-viewer-extensions",
      "welcome-to-the-okf-viewer",
    ]);
    const tree = new FolderTree(state.folders, new Set(state.bundles.map((b) => b.slug)));
    expect(tree.orphans()).toEqual([]);
    expect(tree.loose(state.bundles.map((b) => b.slug))).toEqual([]);
  });
  it("only falls back to local preview addresses outside production", () => {
    delete process.env.OKF_URL;
    expect(pluginOrigin("localhost:3382")).toBe("http://localhost:3382");
    expect(pluginOrigin("other.example.org")).toBeNull();
    vi.stubEnv("NODE_ENV", "production");
    try {
      expect(pluginOrigin("localhost:3382")).toBeNull();
      for (const value of [
        "broken",
        "http://example.org",
        "https://user@example.org",
        "https://example.org/sub",
        "https://foo$bar.example.org",
      ]) {
        process.env.OKF_URL = value;
        expect(pluginOrigin("localhost")).toBeNull();
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("offer the approved plugins at the configured origin", async () => {
    process.env.OKF_URL = "https://docs.example.org/";
    process.env.OKF_LIBRARY = path.join(__dirname, "../../../examples/library.json");
    process.env.OKF_DATA = tempDir("bundle-viewer-plugins");
    const { GET } = await import("../src/app/api/plugin-files/[file]/route");
    const get = (file: string, headers: Record<string, string> = {}) =>
      GET(
        new Request(`http://localhost:3382/plugins/${file}`, {
          headers: {
            "x-forwarded-host": "forged.example.org",
            "x-forwarded-proto": "http",
            ...headers,
          },
        }),
        { params: Promise.resolve({ file }) },
      );
    // Nothing is offered before an admin approved it.
    expect((await get("marketplace.json")).status).toBe(404);
    expect((await get("okf-review-skills.zip")).status).toBe(404);
    const base = "https://docs.example.org";
    const review = await reviewPage(base);
    withReleases(releaseFile(), true, (db) =>
      approveAll(db, "admin", base, review.market!, review.reviews),
    );
    const market = (await (await get("marketplace.json")).json()) as {
      name: string;
      plugins: { name: string; source: { source: string; url: string; sha256: string } }[];
    };
    expect(market.name).toBe("okf-viewer");
    expect(market.plugins.map((p) => p.name)).toEqual([
      "okf-review-skills",
      "okf-review-skills-conformance",
    ]);
    const { source } = market.plugins[0];
    expect(source.url).toBe(
      "https://docs.example.org/plugins/okf-review-skills/1.0.0/plugin.zip",
    );

    // The archive has the digest the marketplace names, and says so as its tag.
    const zip = await get("okf-review-skills.zip");
    expect(zip.headers.get("content-type")).toBe("application/zip");
    expect(zip.headers.get("etag")).toBe(`"${source.sha256}"`);
    const data = Buffer.from(await zip.arrayBuffer());
    expect(createHash("sha256").update(data).digest("hex")).toBe(source.sha256);
    expect(data.includes("skills/check-okf-bundle/SKILL.md")).toBe(true);
    expect(
      (await get("okf-review-skills.zip", { "if-none-match": `"${source.sha256}"` })).status,
    ).toBe(304);

    const all = await get("marketplace.zip");
    expect(all.headers.get("content-disposition")).toBe(
      'attachment; filename="okf-viewer.zip"',
    );
    expect(
      Buffer.from(await all.arrayBuffer()).includes(".agents/plugins/marketplace.json"),
    ).toBe(true);

    const install = await (await get("install.md")).text();
    expect(install).toContain(
      "claude plugin marketplace add https://docs.example.org/plugins/marketplace.json",
    );
    expect(install).toContain("## `okf-review-skills-conformance`");
    expect(install).not.toContain("forged.example.org");
    expect(data.includes("forged.example.org")).toBe(false);
    expect(data.includes("https://docs.example.org")).toBe(true);
    process.env.OKF_URL = "http://insecure.example.org";
    expect((await get("marketplace.json")).status).toBe(404);
    expect((await get("marketplace.zip")).status).toBe(404);
    process.env.OKF_URL = "https://docs.example.org";
    expect(install).not.toMatch(/OKF_DATA|\/home\/|\.data/);

    for (const file of ["nothing.zip", "okf-review-skills", "../x.zip"]) {
      expect((await get(file)).status, file).toBe(404);
    }
  });
  it("name the marketplace after the title of the library", () => {
    expect(marketplaceOf({ title: "Wissen für Alle" }).name).toBe("wissen-fur-alle");
    expect(marketplaceOf({ title: null })).toMatchObject({
      name: "okf-viewer",
      title: "OKF Viewer",
    });
    expect(marketplaceOf({ title: "  " }).name).toBe("okf-viewer");
  });
  it("fetch the whole collection from GitHub, with every bundle and folder of the local library", () => {
    const file = parseLibraryFile(
      fs.readFileSync(path.join(__dirname, "../../../examples/library-github.json"), "utf8"),
    );
    expect(file.errors).toEqual([]);
    expect(file.sources.map((s) => [s.id, s.kind])).toEqual([
      ["examples", "git"],
      ["faulty", "git"],
      ["manuals", "git"],
    ]);
    const local = parseLibraryFile(
      fs.readFileSync(path.join(__dirname, "../../../examples/library.json"), "utf8"),
    );
    const fetched = new Map(file.folders.map((f) => [f.id, f]));
    for (const folder of local.folders) {
      expect(fetched.get(folder.id)).toEqual({
        ...folder,
        bundles: expect.arrayContaining(folder.bundles),
      });
    }
  });
});

describe("the height of an icon", () => {
  it("is 64 until the admin sets another, and refuses what is no height", async () => {
    const dir = await library();
    const config = readConfig();
    const file = path.join(dir, "data", "display.json");
    expect(readIconHeight(config)).toBe(64);
    expect(setIconHeight(config, "32")).toBe(true);
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual({ iconHeight: 32 });
    expect(iconHeightNow()).toBe(32);
    for (const value of ["", "-1", "1.5", "1001", "tall"]) {
      expect(setIconHeight(config, value), value).toBe(false);
    }
    expect(iconHeightNow()).toBe(32);
    expect(setIconHeight(config, "0")).toBe(true);
    expect(iconHeightNow()).toBe(0);
    for (const text of ["{ not json", "null", '{"iconHeight":"tall"}']) {
      fs.writeFileSync(file, text);
      expect(iconHeightNow(), text).toBe(64);
    }
  });
});

describe("the extensions", () => {
  it("are all on until the admin switches one off, and the file keeps the choice", async () => {
    const dir = await library();
    const config = readConfig();
    expect([...readSwitches(config)]).toEqual([
      "maps",
      "skills",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "scp",
      "ratings",
      "related",
      "svg-images",
      "reader",
      "ebook",
      "pdf",
      "bundle-layout",
      "page-turn",
    ]);
    expect([...switchExtension(config, "skills", false)]).toEqual([
      "maps",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "scp",
      "ratings",
      "related",
      "svg-images",
      "reader",
      "ebook",
      "pdf",
      "bundle-layout",
      "page-turn",
    ]);
    expect(
      JSON.parse(fs.readFileSync(path.join(dir, "data", "extensions.json"), "utf8")),
    ).toEqual({ off: ["skills"] });
    expect(extensionActive("skills")).toBe(false);
    expect(extensionActive("maps")).toBe(true);
    expect([...switchExtension(config, "skills", true)]).toEqual([
      "maps",
      "skills",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "scp",
      "ratings",
      "related",
      "svg-images",
      "reader",
      "ebook",
      "pdf",
      "bundle-layout",
      "page-turn",
    ]);
    expect(() => switchExtension(config, "nothing", false)).toThrow(ExtensionRejected);
    // Until the admin switches one, OKF_EXTENSIONS says which are on.
    expect([...initialSwitches({ OKF_EXTENSIONS: "Ratings, maps,later" })].sort()).toEqual([
      "maps",
      "ratings",
    ]);
    expect(initialSwitches({ OKF_EXTENSIONS: "none" }).size).toBe(0);
    for (const value of [undefined, "", " , ", "later"]) {
      expect(initialSwitches({ OKF_EXTENSIONS: value }).size).toBe(15);
    }
    // A file that says nothing usable leaves everything on.
    fs.writeFileSync(path.join(dir, "data", "extensions.json"), "{ not json");
    expect(readSwitches(config).size).toBe(15);
    fs.writeFileSync(path.join(dir, "data", "extensions.json"), '{"off":["later","scp"]}');
    expect([...readSwitches(config)]).toEqual([
      "maps",
      "skills",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "ratings",
      "related",
      "svg-images",
      "reader",
      "ebook",
      "pdf",
      "bundle-layout",
      "page-turn",
    ]);
  });

  it("keep the check against earlier versions off until the admin switches it on", async () => {
    const dir = await library();
    const config = readConfig();
    const file = path.join(dir, "data", "extensions.json");
    const stored = () => JSON.parse(fs.readFileSync(file, "utf8"));
    expect(featureActive("older-versions")).toBe(false);
    expect(initialSwitches({ OKF_EXTENSIONS: "maps,older-versions" }).size).toBe(2);
    // Another switch does not bring it along.
    switchExtension(config, "ratings", false);
    expect(featureActive("older-versions")).toBe(false);
    switchExtension(config, "older-versions", true);
    expect(stored()).toEqual({ off: ["ratings"], on: ["older-versions"] });
    expect(featureActive("older-versions")).toBe(true);
    switchExtension(config, "ratings", true);
    expect(featureActive("older-versions")).toBe(true);
    switchExtension(config, "older-versions", false);
    expect(stored()).toEqual({ off: [] });
    expect(featureActive("older-versions")).toBe(false);
  });

  it("load images from other servers at first only in the desktop app", async () => {
    const dir = await library();
    const config = readConfig();
    const file = path.join(dir, "data", "extensions.json");
    const stored = () => JSON.parse(fs.readFileSync(file, "utf8"));
    expect(featureActive("web-images")).toBe(false);
    switchExtension(config, "web-images", true);
    expect(stored()).toEqual({ off: [], on: ["web-images"] });
    expect(featureActive("web-images")).toBe(true);
    fs.rmSync(file);

    vi.stubEnv("OKF_MODE", "desktop");
    expect(featureActive("web-images")).toBe(true);
    // A choice made before this feature came leaves it on.
    fs.writeFileSync(file, '{"off":["page-turn"]}');
    expect(featureActive("web-images")).toBe(true);
    switchExtension(config, "web-images", false);
    expect(stored().off).toContain("web-images");
    expect(featureActive("web-images")).toBe(false);
    expect(featureActive("older-versions")).toBe(false);
    switchExtension(config, "web-images", true);
    expect(featureActive("web-images")).toBe(true);
    vi.stubEnv("OKF_MODE", "");
  });

  it("check the bundles against the version they declare only while that is on", async () => {
    const dir = await library();
    writeFiles(dir, {
      "bundles/notes/index.md": '---\nokf_version: "0.2"\ntitle: Notes\n---\n\n# Notes\n',
    });
    const start = Date.now();
    const now = vi.spyOn(Date, "now");
    const read = async (after: number) => {
      now.mockReturnValue(start + after);
      const bundle = (await currentLibrary()).bundles.find((b) => b.slug === "notes")!;
      return [bundle.okfVersion, bundle.checkedVersion, bundle.conformanceErrors];
    };
    expect(await read(6000)).toEqual(["0.2", "0.3", 0]);
    switchExtension(readConfig(), "declared-version", true);
    expect(await read(12000)).toEqual(["0.2", "0.2", 1]);
    switchExtension(readConfig(), "declared-version", false);
    expect(await read(18000)).toEqual(["0.2", "0.3", 0]);
  });

  it("leave the index as it is when a feature of the viewer is switched", async () => {
    await library();
    const first = await currentLibrary();
    expect(featureActive("ratings")).toBe(true);
    switchExtension(readConfig(), "ratings", false);
    switchExtension(readConfig(), "related", false);
    expect(featureActive("ratings")).toBe(false);
    expect(featureActive("related")).toBe(false);
    expect(readExtensions(readConfig())).toEqual(ALL_EXTENSIONS);
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    expect((await currentLibrary()).builtAt).toBe(first.builtAt);
  });

  it("say whether an SVG opened on its own shows the pictures it holds", async () => {
    const dir = await library();
    writeFiles(dir, {
      "bundles/notes/plan.svg": '<svg xmlns="http://www.w3.org/2000/svg"/>',
      "bundles/notes/photo.png": "\x89PNG\r\n\x1a\n",
    });
    const { GET } = await import("../src/app/media/[slug]/[...path]/route");
    const get = (file: string, etag?: string) =>
      GET(
        new Request(`http://viewer.test/media/notes/${file}`, {
          headers: etag ? { "if-none-match": etag } : {},
        }),
        { params: Promise.resolve({ slug: "notes", path: [file] }) },
      );
    const policy = (r: Response) => r.headers.get("content-security-policy");
    const on = await get("plan.svg");
    expect(on.status).toBe(200);
    expect(policy(on)).toContain("img-src data:");
    expect(policy(on)).toContain("default-src 'none'");
    expect(policy(on)).toContain("sandbox");
    // A browser asks again each time and learns from the tag that nothing changed.
    expect(on.headers.get("cache-control")).toContain("no-cache");
    const tag = on.headers.get("etag")!;
    expect((await get("plan.svg", tag)).status).toBe(304);
    expect(policy(await get("photo.png"))).not.toContain("img-src");

    switchExtension(readConfig(), "svg-images", false);
    const off = await get("plan.svg", tag);
    expect(off.status).toBe(200);
    expect(policy(off)).not.toContain("img-src");
    expect(policy(off)).toContain("sandbox");
    expect((await get("plan.svg", off.headers.get("etag")!)).status).toBe(304);
  });

  it("build the index anew when one is switched", async () => {
    await library();
    const first = await currentLibrary();
    expect(extensionOn("scp")).toBe(true);
    switchExtension(readConfig(), "scp", false);
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    const second = await currentLibrary();
    expect(second.run?.built).toBe(true);
    expect(second.builtAt).not.toBe(first.builtAt);
    expect(extensionOn("scp")).toBe(false);
    expect(extensionOn("maps")).toBe(true);
  });

  it("take the plugins out of the descriptions for agents and of their route", async () => {
    await library();
    const request = new Request("https://docs.example.org/llms.txt");
    expect(await contract.llmsTxt.GET(request).text()).toContain("/plugins/install.md");
    expect(await contract.agentsMd.GET(request).text()).toContain("# Skills as plugins");
    expect(await loadPlugins()).not.toBeNull();
    switchExtension(readConfig(), "skills", false);
    expect(await contract.llmsTxt.GET(request).text()).not.toContain("plugins");
    expect(await contract.agentsMd.GET(request).text()).not.toContain("# Skills as plugins");
    const doc = (await contract.openApi.GET(request).json()) as { paths: object };
    expect(Object.keys(doc.paths)).not.toContain("/plugins/{file}");
    expect(await loadPlugins()).toBeNull();
  });
});

describe("the scope of a search", () => {
  const { folders } = checkFolders([
    { id: "top", name: "Top", bundles: ["a"] },
    { id: "sub", name: "Sub", parent: "top", bundles: ["b"] },
    { id: "other", name: "Other", bundles: ["c"] },
  ]);
  const known = new Set(["a", "b", "c", "d"]);
  const tree = new FolderTree(folders, known);
  const of = (query: string) => readScope(new URLSearchParams(query), tree, known);

  it("is every bundle when nothing is chosen", () => {
    expect(of("q=x").slugs).toBeNull();
  });
  it("joins folders with their subfolders and bundles, each once", () => {
    const s = of("folder=top&bundle=d&bundle=d&folder=top");
    expect(s.folders).toEqual(["top"]);
    expect(s.bundles).toEqual(["d"]);
    expect([...s.slugs!].sort()).toEqual(["a", "b", "d"]);
  });
  it("names what does not exist and leaves it out", () => {
    const s = of("folder=nowhere&bundle=zz&bundle=c");
    expect(s.unknown).toEqual({ folders: ["nowhere"], bundles: ["zz"] });
    expect([...s.slugs!]).toEqual(["c"]);
  });
});
