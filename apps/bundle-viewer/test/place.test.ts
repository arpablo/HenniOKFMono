import { describe, expect, it, vi } from "vitest";
import { FolderTree, checkFolders } from "../src/lib/folders";
import type { Loaded } from "../src/lib/load";
import { layoutOfPlace, placeOf, somePlaceHasLayout } from "../src/lib/place";

/** Which addresses have a layout of their own, and which one. */

vi.mock("@okfmono/okf-index/read", async (original) => ({
  ...(await original<object>()),
  getBundle: (slug: string) => BUNDLES.find((b) => b.slug === slug) ?? null,
}));

const BUNDLES = [
  { slug: "recipes", frontMatter: { "x-okf-viewer-layout": " rhino " } },
  { slug: "stray", frontMatter: { "x-okf-viewer-layout": "gone" } },
  { slug: "plain", frontMatter: null },
  { slug: "wrong", frontMatter: { "x-okf-viewer-layout": ["rhino"] } },
];

describe("the place of an address", () => {
  it("is a folder or a bundle with everything in it", () => {
    expect(placeOf("/folders/lamps")).toEqual({ kind: "folder", id: "lamps" });
    for (const address of [
      "/bundles/lamp",
      "/bundles/lamp/read/care/clean?map=x",
      "/bundles/lamp/reader/map",
      "/graph?bundle=lamp&log=1",
      "/tags/care?bundle=lamp",
      "/types?folder=garden&bundle=lamp",
    ]) {
      expect(placeOf(address)).toEqual({ kind: "bundle", id: "lamp" });
    }
    expect(placeOf("/tags?folder=garden")).toEqual({ kind: "folder", id: "garden" });
  });

  it("is none on every other page", () => {
    for (const address of [
      "/",
      "/bundles",
      "/bundles/%",
      "/graph",
      "/search?bundle=lamp",
      "/settings/folders/lamps",
      "/plugins?bundle=lamp",
    ]) {
      expect(placeOf(address)).toBeNull();
    }
  });
});

describe("the layout of a place", () => {
  const { folders } = checkFolders([
    {
      id: "kitchen",
      name: "Kitchen",
      layout: "cortex",
      bundles: ["recipes", "stray", "plain"],
    },
  ]);
  const loaded = (list = folders) =>
    ({
      state: "ready",
      library: { bundles: BUNDLES, folders: list },
      tree: new FolderTree(list, new Set(BUNDLES.map((b) => b.slug))),
    }) as unknown as Loaded;
  const known = (l: string) => l !== "gone";
  const of = (id: string, byBundle = true) =>
    layoutOfPlace(loaded(), { kind: "bundle", id }, { known, byBundle });

  it("is the one the bundle names, else the one of its folder", () => {
    expect(of("recipes")).toBe("rhino");
    expect(of("stray")).toBe("cortex");
    expect(of("plain")).toBe("cortex");
    expect(of("wrong")).toBeNull();
    // A bundle that is hidden or absent says nothing.
    expect(of("hidden")).toBeNull();
  });

  it("is only the one of the folder while bundles may not name theirs", () => {
    expect(of("recipes", false)).toBe("cortex");
    expect(somePlaceHasLayout(loaded([]), { known, byBundle: true })).toBe(true);
    expect(somePlaceHasLayout(loaded([]), { known, byBundle: false })).toBe(false);
    expect(somePlaceHasLayout(loaded(), { known, byBundle: false })).toBe(true);
  });
});
