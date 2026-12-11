import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionType } from "@okfmono/okf/extension-types";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/**
 * Maps: a concept of the type `OKF-Map` holds a structure of its bundle as
 * the first nested list of links in its body. No profile is needed.
 */

afterEach(() => cleanUp());

const ROOT = `---\nokf_version: "0.3"\ntitle: Test\n---\n\n# Test\n`;
const map = (body: string, type = "OKF-Map") => `---\ntype: ${type}\n---\n\n${body}`;

const read = (files: Record<string, string>) => readBundle(makeBundle(files), "bundle");
const found = (b: ReturnType<typeof read>) =>
  b.findings.filter((f) => f.code.startsWith("map-")).map((f) => `${f.code} ${f.file}`);

describe("the types of the extensions", () => {
  it("knows OKF-Map, OKF-Skill and OKF-Plugin without regard to case, and nothing else", () => {
    expect(extensionType("OKF-Map")).toBe("map");
    expect(extensionType(" okf-skill ")).toBe("skill");
    expect(extensionType("OKF-PLUGIN")).toBe("plugin");
    expect(extensionType("Map")).toBeNull();
    expect(extensionType("Skill")).toBeNull();
    expect(extensionType(null)).toBeNull();
    expect(extensionType(7)).toBeNull();
  });
});

describe("maps", () => {
  it("reads the first list of the body as nested entries", () => {
    const body = [
      "# Manual",
      "",
      "Read in this order.",
      "",
      "* [Safety](safety/index.md) - Before you start",
      "  * [Intended use](safety/use.md)",
      "* [Parts](parts/)",
      "",
      "## More",
      "",
      "* [Later list](safety/use.md)",
      "",
    ].join("\n");
    const b = read({
      "index.md": ROOT,
      "map.md": map(body),
      "safety/index.md": "# Safety\n",
      "safety/use.md": "---\ntype: Thing\n---\n",
      "parts/p.md": "---\ntype: Thing\n---\n",
    });
    expect(b.maps).toEqual([
      {
        file: "map.md",
        entries: [
          {
            title: "Safety",
            file: "safety/index.md",
            dir: null,
            description: "Before you start",
            line: 9,
            children: [
              {
                title: "Intended use",
                file: "safety/use.md",
                dir: null,
                description: null,
                line: 10,
                children: [],
              },
            ],
          },
          {
            title: "Parts",
            file: null,
            dir: "parts",
            description: null,
            line: 11,
            children: [],
          },
        ],
      },
    ]);
    expect(found(b)).toEqual([]);
    expect(b.profile).toBeNull();
  });

  it("takes only a concept of the type OKF-Map for a map, whatever its title or its profile says", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": "---\ntype: Map\ntitle: Map\n---\n\n* [B](b.md)\n",
      "b.md": "---\ntype: Reading path\nx-okf-scp:\n  role: map\n---\n\n* [A](a.md)\n",
    });
    expect(b.maps).toEqual([]);
    expect(found(b)).toEqual([]);
  });

  it("reports a map without list, an entry without link or target, and a cycle of maps", () => {
    const b = read({
      "index.md": ROOT,
      "empty.md": map("Nothing here.\n"),
      "m1.md": map("* plain text\n  * [Two](m2.md)\n* [Web](https://example.org)\n"),
      "m2.md": map("* [One](m1.md)\n", "okf-map"),
    });
    expect(b.maps.find((m) => m.file === "m1.md")!.entries.map((e) => e.file)).toEqual([
      "m2.md",
    ]);
    expect(found(b).sort()).toEqual([
      "map-cycle m1.md",
      "map-empty empty.md",
      "map-entry m1.md",
      "map-entry m1.md",
    ]);
  });
});
