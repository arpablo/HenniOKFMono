import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import {
  ALL_EXTENSIONS,
  EXTENSIONS,
  EXTENSION_IDS,
  activeType,
  extensionList,
  extensionSet,
} from "@okfmono/okf/extensions";
import { profileOf, scpModule } from "@okfmono/okf-scp/scp";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleMaps } from "@okfmono/okf-index/maps";
import { conceptPlaces } from "@okfmono/okf-index/profile";
import {
  extensionOn,
  getBundle,
  indexExtensions,
  listBundles,
  pageByRoute,
} from "@okfmono/okf-index/read";
import { agentInstructions } from "@okfmono/okf-mcp/agents";
import { createOkfMcpServer } from "@okfmono/okf-mcp/server";
import { pluginCandidates } from "@okfmono/okf-plugins/plugins";
import { cleanUp, setIndex, tempDir } from "../test-support/helpers";

/**
 * The extensions switched on and off: what the reader, the index, the
 * plugins and the MCP server make of the same bundles with each set.
 */

const EXAMPLES = fileURLToPath(new URL("../examples", import.meta.url));
const FAULTY_EXAMPLES = fileURLToPath(new URL("../faulty-examples", import.meta.url));
const NAMES = ["fina-s1-scp", "okf-review-skills", "faulty-scp"];

/** The directory of a bundle of NAMES. */
function dirOf(name: string): string {
  return path.join(name.startsWith("faulty-") ? FAULTY_EXAMPLES : EXAMPLES, name);
}

let restore: (() => void) | null = null;
afterEach(() => {
  restore?.();
  restore = null;
  cleanUp();
});

function build(on?: readonly string[]) {
  const dir = tempDir("extensions");
  restore = setIndex(dir, Object.fromEntries(NAMES.map((name) => [name, dirOf(name)])));
  const locations = NAMES.map((name) => ({
    name,
    directory: name,
    root: dirOf(name),
    source: "",
    location: name,
    commit: null,
    rank: 0,
  }));
  return buildIndex(
    locations,
    path.join(dir, "index.sqlite"),
    [],
    null,
    null,
    on ? { extensions: extensionSet(on) } : {},
  );
}

const tools = async () =>
  Object.keys(
    (
      (await createOkfMcpServer({ name: "test", version: "1" } as never)) as unknown as {
        _registeredTools: Record<string, unknown>;
      }
    )._registeredTools,
  );

describe("the register", () => {
  it("names maps, skills, hazards and the profile, each type in one extension", () => {
    expect([...EXTENSION_IDS]).toEqual([
      "maps",
      "skills",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "scp",
    ]);
    expect(EXTENSIONS.map((e) => e.id)).toEqual([...EXTENSION_IDS]);
    expect(extensionList(ALL_EXTENSIONS)).toEqual([
      "maps",
      "skills",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "scp",
    ]);
    expect(extensionList(extensionSet(["scp", "nothing", 7, "maps"]))).toEqual(["maps", "scp"]);
  });

  it("knows a type only while its extension is on", () => {
    expect(activeType("OKF-Map", ALL_EXTENSIONS)).toBe("map");
    expect(activeType("OKF-Map", extensionSet(["skills"]))).toBeNull();
    expect(activeType("okf-plugin", extensionSet(["skills"]))).toBe("plugin");
    expect(activeType("Thing", ALL_EXTENSIONS)).toBeNull();
  });
});

describe("the reader", () => {
  const read = (name: string, on: readonly string[]) =>
    readBundle(dirOf(name), name, {
      extensions: extensionSet(on),
      modules: [scpModule],
    });
  const prefixes = (name: string, on: readonly string[]) =>
    new Set(read(name, on).findings.map((f) => f.code.split("-")[0]));

  it("reads no profile and reports none of its findings while it is off", () => {
    expect(
      profileOf(read("fina-s1-scp", ["maps", "skills", "hazards", "embeds", "scp"])),
    ).not.toBeNull();
    const off = read("fina-s1-scp", ["maps", "skills"]);
    expect(profileOf(off)).toBeNull();
    expect(off.maps.length).toBeGreaterThan(0);
    expect(
      prefixes("faulty-scp", ["maps", "skills", "hazards", "embeds", "scp"]).has("scp"),
    ).toBe(true);
    expect(prefixes("faulty-scp", ["maps", "skills"]).has("scp")).toBe(false);
  });

  it("reads no map and reports none of its findings while maps are off", () => {
    expect(prefixes("faulty-scp", ["maps"]).has("map")).toBe(true);
    const off = read("faulty-scp", ["scp"]);
    expect(off.maps).toEqual([]);
    expect(off.findings.some((f) => f.code.startsWith("map-"))).toBe(false);
  });
});

describe("the index", () => {
  it("has every extension on unless told otherwise", async () => {
    build();
    expect(extensionList(indexExtensions())).toEqual([
      "maps",
      "skills",
      "hazards",
      "embeds",
      "vocabulary",
      "rules",
      "scp",
    ]);
    expect(pageByRoute("fina-s1-scp", "first-espresso")?.extension).toBe("map");
    expect(bundleMaps("fina-s1-scp").length).toBe(1);
    expect(getBundle("fina-s1-scp")?.scpVersion).toBe("0.2");
    expect(listBundles().flatMap((b) => pluginCandidates(b)).length).toBeGreaterThan(0);
    expect(await tools()).toEqual(expect.arrayContaining(["find_concept", "bundle_maps"]));
  });

  it("leaves no trace of an extension that is off", async () => {
    build([]);
    expect(extensionList(indexExtensions())).toEqual([]);
    expect(extensionOn("scp")).toBe(false);
    const page = pageByRoute("fina-s1-scp", "first-espresso");
    // The page stays, as an ordinary concept of a type the reader does not know.
    expect(page?.type).toBe("OKF-Map");
    expect(page?.extension).toBeNull();
    expect(page?.scp).toBeNull();
    expect(bundleMaps("fina-s1-scp")).toEqual([]);
    expect(getBundle("fina-s1-scp")?.scpVersion).toBeNull();
    expect(listBundles().flatMap((b) => pluginCandidates(b))).toEqual([]);
    const some = (await tools()).sort();
    expect(some).toContain("read_page");
    expect(some).not.toContain("find_concept");
    expect(some).not.toContain("bundle_maps");
  });

  it("switches each extension by itself", async () => {
    build(["skills"]);
    expect(listBundles().flatMap((b) => pluginCandidates(b)).length).toBeGreaterThan(0);
    expect(bundleMaps("fina-s1-scp")).toEqual([]);
    expect(conceptPlaces("urn:example:nothing")).toEqual([]);
    expect(await tools()).not.toContain("find_concept");
  });
});

describe("the instructions for agents", () => {
  const text = (on: readonly string[]) =>
    agentInstructions({
      name: "T",
      base: "https://docs.example.org",
      serverName: "t",
      extensions: extensionSet(on),
    });

  it("name the tools of the extensions that are on", () => {
    expect(text(["maps", "scp"])).toMatch(/\| `find_concept` \|[^\n]+\n\| `bundle_maps` \|/);
    expect(text(["maps"])).not.toContain("| `find_concept`");
    expect(text(["scp"])).not.toContain("| `bundle_maps`");
    expect(text([])).toMatch(/\| `list_findings` \|[^\n]+\n\| `list_comments`/);
  });
});
