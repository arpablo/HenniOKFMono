import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionType } from "@okfmono/okf/extension-types";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/**
 * Maps: a concept of the type `OKF-Map` holds a structure of its bundle as
 * the links in its body, in their order. No profile is needed.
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
  it("reads the lists of the body as nested entries, one after the other", () => {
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
          {
            title: "More",
            file: null,
            dir: null,
            description: null,
            line: 13,
            children: [
              {
                title: "Later list",
                file: "safety/use.md",
                dir: null,
                description: null,
                line: 15,
                children: [],
              },
            ],
          },
        ],
      },
    ]);
    expect(found(b)).toEqual([]);
  });

  it.each([
    [
      "the links behind other text, each as an entry",
      "* See [B](b.md) and [C](c.md)\n  * [D](d.md)\n* **[E](e.md)**\n",
      ["b.md", "c.md", "d.md", "e.md"],
    ],
    [
      "no list that links nothing of the bundle",
      "See [E](e.md).\n\n* [B](b.md)\n\nNotes:\n\n* Plain\n* [Web](https://example.org)\n\n1. [C](c.md)\n",
      ["b.md", "c.md"],
    ],
    [
      "the links of the text when no list has any, each once",
      "Start with [B](b.md) and [the web](https://example.org).\n\n> Then [C](c.md), again [B](b.md), [here](map.md).\n\n* Plain\n",
      ["b.md", "c.md"],
    ],
  ])("takes %s", (_, body, files) => {
    const page = "---\ntype: Thing\n---\n";
    const b = read({
      "index.md": ROOT,
      "map.md": map(body),
      ...Object.fromEntries(["b", "c", "d", "e"].map((n) => [`${n}.md`, page])),
    });
    expect(b.maps[0].entries.map((e) => e.file)).toEqual(files);
    expect(found(b)).toEqual([]);
  });

  it.each([
    [
      "headings and bold lines over the lists",
      "# Title\n\nIntro.\n\n## One\n\n**First:**\n\n* [B](b.md)\n\n**Second**\n\nText.\n\n* [C](c.md)\n\n## Two\n\n* [D](d.md)\n\n## Empty\n\n* Plain\n",
      ["One(First(b.md) Second(c.md))", "Two(d.md)"],
    ],
    ["no heading over the whole map", "# Title\n\n## The route\n\n* [B](b.md)\n", ["b.md"]],
    [
      "a list before the first heading",
      "* [B](b.md)\n\n## More\n\n* [C](c.md)\n",
      ["b.md", "More(c.md)"],
    ],
    ["a heading that is a link as its page", "## [B](b.md)\n\n* [C](c.md)\n", ["b.md(c.md)"]],
    [
      "entries without a link of their own",
      "* Herbs\n  * [B](b.md)\n* **Trees:** [C](c.md), [D](d.md)\n",
      ["Herbs(b.md)", "Trees(c.md d.md)"],
    ],
    [
      "no bold word within a sentence",
      "* [B](b.md)\n\n**Note** this.\n\n* [C](c.md)\n",
      ["b.md", "c.md"],
    ],
  ])("groups by %s", (_, body, shape) => {
    const page = "---\ntype: Thing\n---\n";
    const b = read({
      "index.md": ROOT,
      "map.md": map(body),
      ...Object.fromEntries(["b", "c", "d"].map((n) => [`${n}.md`, page])),
    });
    type Entries = (typeof b.maps)[number]["entries"];
    const show = (list: Entries): string[] =>
      list.map((e) => {
        const below = show(e.children).join(" ");
        return (e.file ?? e.title) + (below && `(${below})`);
      });
    expect(show(b.maps[0].entries)).toEqual(shape);
    expect(found(b)).toEqual([]);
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

  it("reports a map without links, an entry without link or target, and a cycle of maps", () => {
    const b = read({
      "index.md": ROOT,
      "empty.md": map("Nothing here.\n"),
      "m1.md": map("* plain text\n* [Two](m2.md)\n* [Web](https://example.org)\n"),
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
