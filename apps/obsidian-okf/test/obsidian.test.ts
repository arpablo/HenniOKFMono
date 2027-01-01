import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { checkSources } from "@okfmono/okf-producer/check";
import { produce } from "@okfmono/okf-producer/produce";
import { publish } from "@okfmono/okf-producer/publish";
import { serve } from "@okfmono/okf-producer/serve";
import { openSource } from "@okfmono/okf-producer/source";
import { loadSource } from "@okfmono/okf-sources/load";
import { PROVENANCE_LISTS, parseConfig } from "../src/config.ts";
import { obsidian } from "../src/converter.ts";
import { idsCommand, withId } from "../src/ids.ts";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/** The converter for vaults of Obsidian. */

afterAll(cleanUp);

const EXAMPLE = path.join(import.meta.dirname, "../example-vault");
const open = (source: string, exclude: string[] = []) =>
  openSource({ source, exclude, cache: source });

/** Converts a vault of these files; gives the texts of the bundle and what was reported. */
async function convert(files: Record<string, string>, options = {}) {
  const vault = tempDir("vault");
  writeFiles(vault, files);
  const { bundles, messages } = await produce(obsidian, await open(vault), {
    id: "vault",
    ...options,
  });
  const texts = Object.fromEntries(
    bundles[0].files.map((f) => [
      f.path,
      typeof f.content === "string" ? f.content : `copy of ${path.basename(f.path)}`,
    ]),
  );
  const page = (p: string) => {
    const fm = parseFrontMatter(texts[p]);
    if (fm.state !== "ok") throw new Error(`${p}: ${fm.state}`);
    return { data: fm.data, body: fm.body.trim() };
  };
  return { texts, page, messages: messages.map((m) => `${m.file ?? ""}: ${m.text}`) };
}
/** The text one note becomes, with two other files in the vault. */
async function body(text: string, more: Record<string, string> = {}) {
  const r = await convert({
    "Note.md": text,
    "Other page.md": "## One (1)\n\nText\n\n## Two",
    "img/a b.png": "PNG",
    ...more,
  });
  return { ...r, body: r.page("Note.md").body };
}

describe("the links of a note", () => {
  it.each([
    ["[[Other page]]", "[Other page](Other%20page.md)"],
    ["[[other PAGE.md|the text]]", "[the text](Other%20page.md)"],
    ["[[Other page#Two]]", "[Other page > Two](Other%20page.md#two)"],
    ["[[Other page#One (1)|x]]", "[x](Other%20page.md#one-1)"],
    ["[[Other page#^block]]", "[Other page](Other%20page.md)"],
    ["[[Other page|a [b] c]]", "[[Other page|a [b] c]]"],
    ["![[a b.png]]", "![a b](img/a%20b.png)"],
    ["![[a b.png|300]]", "![a b](img/a%20b.png)"],
    ["![[a b.png|A lamp]]", "![A lamp](img/a%20b.png)"],
    ["[[a b.png]]", "[a b.png](img/a%20b.png)"],
    ["[text *here*](Other%20page.md#Two)", "[text *here*](Other%20page.md#two)"],
    ["[text](<Other page>)", "[text](Other%20page.md)"],
    ["![x|200](img/a%20b.png)", "![x](img/a%20b.png)"],
    ["[![[a b.png]]](https://example.org)", "[![a b](img/a%20b.png)](https://example.org)"],
    ["[![x](img/a%20b.png)](Other%20page.md)", "[![x](img/a%20b.png)](Other%20page.md)"],
    ["<https://example.org/x>", "<https://example.org/x>"],
    ["[a][b]\n\n[b]: Other%20page.md", "[a][b]\n\n[b]: Other%20page.md"],
    ["| a |\n| - |\n| [[Other page\\|x]] |", "| a |\n| - |\n| [x](Other%20page.md) |"],
    ["`[[Other page]]` and $[[1]]$", "`[[Other page]]` and $[[1]]$"],
    ["$5 for [[Other page]], $6", "$5 for [Other page](Other%20page.md), $6"],
    ["```\n[[Other page]] ==x== %%y%%\n```", "```\n[[Other page]] ==x== %%y%%\n```"],
  ])("%s", async (from, to) => {
    expect((await body(from)).body).toBe(to);
  });

  it("become text when the vault does not hold their target", async () => {
    const r = await body("[[Nowhere|gone]], [x *y*](Nowhere.md), ![[no.png]]");
    expect(r.body).toBe("gone, x *y*, no.png");
    expect(r.messages).toContain('Note.md: "Nowhere" was not found');
  });

  it("find a name in any folder, first beside the note", async () => {
    const r = await convert({
      "a/From.md": "[[Same]] [[b/Same]] [[Deep]]",
      "a/Same.md": "",
      "b/Same.md": "",
      "b/c/Deep.md": "",
    });
    expect(r.page("a/From.md").body).toBe(
      "[Same](Same.md) [b/Same](../b/Same.md) [Deep](../b/c/Deep.md)",
    );
  });
});

describe("the links on the page of the manual", () => {
  const manual = fs.readFileSync(
    path.join(
      import.meta.dirname,
      "../../../manuals/okf-viewer-documentation/converters/obsidian-configuration.md",
    ),
    "utf8",
  );
  const section = manual.split("# Links between notes")[1].split("\n# ")[0];
  const rows = [...section.matchAll(/^\| `(.+?)` \| `(.+?)` \|/gm)].map((m) => [
    m[1].replace("\\|", "|"),
    m[2],
  ]);
  const paths = /```text\r?\n([\s\S]*?)```/.exec(section)![1].trim().split(/\r?\n/);

  it("become what its table says", async () => {
    expect(rows).toHaveLength(10);
    const files = Object.fromEntries(paths.map((p) => [p, ""]));
    files["Garden/Beds/Tomato.md"] = "## Watering";
    files["Kitchen/Soup.md"] = rows.map(([from]) => from).join("\n\n");
    files["obsidian-okf.json"] = JSON.stringify({ exclude: ["Private"] });
    const r = await convert(files);
    expect(r.page("Kitchen/Soup.md").body.trim()).toBe(rows.map(([, to]) => to).join("\n\n"));
  });
});

describe("the text of a note", () => {
  it.each([
    ["a ==b c== d", "a **b c** d"],
    ["a == b == c", "a == b == c"],
    ["a %%secret [[Other page]]%% b", "a  b"],
    ["a <!-- secret --> b", "a  b"],
    ["a\n\n%%\nsecret, never closed", "a"],
    ["A line. ^abc-1", "A line."],
    ["2^10 and x ^2 y", "2^10 and x ^2 y"],
    ["> [!info]\n> Text", "> [!NOTE]\n> Text"],
    [
      "> [!danger]- Hot [[Other page]]\n> Text",
      "> [!CAUTION]\n> **Hot [Other page](Other%20page.md)**\n>\n> Text",
    ],
    [
      "Before\n![[Other page]]\nAfter",
      'Before\n\n[Other page](Other%20page.md "embed")\n\nAfter',
    ],
    ["![[Other page#Two]]", '[Other page > Two](Other%20page.md#two "embed")'],
    ["See ![[Other page]].", "See [Other page](Other%20page.md)."],
  ])("%s", async (from, to) => {
    expect((await body(from)).body).toBe(to);
  });

  it("loses the heading that repeats its title, and names formulas", async () => {
    const r = await body("# Note\n\n$x^2$");
    expect(r.body).toBe("$x^2$");
    expect(r.messages).toContain("Note.md: its formulas are shown as text by the viewer");
  });

  it("is kept with windows line ends", async () => {
    const r = await body("> [!tip] Title\r\n> Text\r\n\r\n![[Other page]]\r\nx ^id\r\n");
    expect(r.body).toContain('[Other page](Other%20page.md "embed")');
    expect(r.body).toMatch(/^> \[!TIP\]\s*\n> \*\*Title\*\*\s*\n>\s*\n> Text/);
    expect(r.body).not.toContain("^id");
  });
});

describe("the properties of a note", () => {
  it("become the front matter, and all of them stand under x-origin-properties too", async () => {
    const r = await convert(
      {
        "Lamp.md":
          "---\ntags: [a, '#b/c']\naliases: [L]\nstatus: in progress\nrating: 5\ndescription: A lamp\nempty:\nmy key: x\nx-own: 1\nsources: [book]\n---\n#A and #d/e, no#tag, #1, `#code`",
      },
      { author: "human:anna" },
    );
    const { data } = r.page("Lamp.md");
    expect(data).toMatchObject({
      type: "Concept",
      title: "Lamp",
      description: "A lamp",
      tags: ["a", "b/c", "d/e"],
      "x-own": 1,
      generated: { by: "human:anna" },
    });
    expect(data["x-origin-properties"]).toEqual({
      tags: ["a", "#b/c"],
      aliases: ["L"],
      status: "in progress",
      rating: 5,
      description: "A lamp",
      empty: null,
      "my key": "x",
      "x-own": 1,
      sources: ["book"],
    });
    expect(data).not.toHaveProperty("status");
    expect(data).not.toHaveProperty("rating");
    // Without an author the converter is named, since OKF knows no time without an actor.
    expect((await convert({ "a.md": "" })).page("a.md").data).toEqual({
      type: "Concept",
      title: "a",
      generated: {
        by: `obsidian-okf/${obsidian.version}`,
        at: expect.stringMatching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/),
      },
    });
  });

  it("that cannot be read are named, and the text stays", async () => {
    const r = await convert({ "a.md": "---\na: [\n---\nText" });
    expect(r.page("a.md").body).toBe("Text");
    expect(r.messages[0]).toContain("its properties were not read");
  });

  it("hold the concept id, and a copy is named", async () => {
    const id = "urn:uuid:6f0c1c4e-9d0b-4b53-8f0e-2f5a7f6d1a01";
    const r = await convert({
      "a.md": `---\nokf-id: ${id}\n---\n`,
      "b.md": `---\nokf-id: ${id.toUpperCase().replace("URN:UUID", "urn:uuid")}\n---\n`,
      "c.md": "---\nokf-id: 7\n---\n",
    });
    expect(r.page("a.md").data["x-okf-scp"]).toEqual({ id });
    expect(r.page("index.md").data["x-okf-scp"]).toEqual({ profile: "0.2" });
    expect(r.messages.join("\n")).toContain("b.md: has the same okf-id as a.md");
    expect(r.messages.join("\n")).toContain("c.md: okf-id is no URN");
    expect((await convert({ "a.md": "" })).page("index.md").data).not.toHaveProperty(
      "x-okf-scp",
    );
  });
});

describe("the files of a vault", () => {
  it("stay out when private, of another format or named by no note", async () => {
    const r = await convert({
      "Note.md": "[[Private]] ![[used.png]] %%![[secret.png]]%%",
      "Private.md": "---\npublish: false\n---\nSecret",
      "Board.canvas": "{}",
      "used.png": "",
      "secret.png": "",
      ".obsidian/app.json": "{}",
      ".trash/Old.md": "Old",
    });
    expect(Object.keys(r.texts).sort()).toEqual(["Note.md", "index.md", "used.png"]);
    expect(r.page("Note.md").body).toBe("Private ![used](used.png)");
    expect(r.messages.join("\n")).toContain("1 files that no note links were left out");
  });

  it("get another name where OKF reserves it, and links follow", async () => {
    const r = await convert({
      "a/Index.md": "---\ntype: Overview\n---\nMine",
      "a/index-note.md": "Taken",
      "log.md": "[[a/Index]]",
    });
    expect(Object.keys(r.texts).sort()).toEqual([
      "a/index-note-2.md",
      "a/index-note.md",
      "a/index.md",
      "index.md",
      "log-note.md",
    ]);
    expect(r.page("log-note.md").body).toBe("[a/Index](a/index-note-2.md)");
  });

  it("need a name that can stand in an address", async () => {
    await expect(convert({ "a.md": "" }, { id: null })).resolves.toBeDefined();
    const vault = path.join(tempDir("vault"), "木");
    writeFiles(vault, { "a.md": "" });
    await expect(produce(obsidian, await open(vault))).rejects.toThrow("--id");
  });
});

describe("the configuration of a vault", () => {
  const CONFIG = "obsidian-okf.json";
  const withConfig = (config: unknown, files: Record<string, string>) =>
    convert({
      [CONFIG]: typeof config === "string" ? config : JSON.stringify(config),
      ...files,
    });
  const typesOf = (r: Awaited<ReturnType<typeof convert>>, ...files: string[]) =>
    files.map((f) => r.page(f).data.type);

  it("gives the type by the note, then its innermost folder, then the default", async () => {
    const r = await withConfig(
      {
        types: {
          default: "Thought",
          rename: { Buch: "Book" },
          folders: { "Tagebücher/": "Journalentry", "Tagebücher/Reisen": "Trip" },
        },
      },
      {
        "a.md": "",
        "b.md": "---\ntype: buch\n---",
        "c.md": "---\ntype: Film\n---",
        // The folder as macOS may write it, with its umlaut in two characters.
        "Tagebu\u0308cher/d.md": "",
        "Tagebu\u0308cher/e.md": "---\ntype: Buch\n---",
        "Tagebu\u0308cher/Reisen/f.md": "",
        "Tagebücher2/g.md": "",
      },
    );
    expect(typesOf(r, "a.md", "b.md", "c.md", "Tagebücher2/g.md")).toEqual([
      "Thought",
      "Book",
      "Film",
      "Thought",
    ]);
    const below = "Tagebu\u0308cher";
    expect(typesOf(r, `${below}/d.md`, `${below}/e.md`, `${below}/Reisen/f.md`)).toEqual([
      "Journalentry",
      "Book",
      "Trip",
    ]);
    expect(r.page("b.md").data["x-origin-properties"]).toEqual({ type: "buch" });
    expect(Object.keys(r.texts)).not.toContain(CONFIG);
    expect(r.messages).toEqual([]);
  });

  it("names the property with the last change, else the file counts", async () => {
    const vault = tempDir("vault");
    writeFiles(vault, {
      [CONFIG]: '{ "modified": ["Updated", "created"] }',
      "day.md": "---\nupdated: 2026-01-31\n---",
      "time.md": "---\nupdated:\ncreated: 2026-01-31T08:30\n---",
      "zone.md": "---\nupdated: 2026-01-31T08:30:15+02:00\n---",
      "bad.md": "---\nupdated: yesterday\n---",
      "none.md": "",
    });
    const past = new Date("2026-01-02T03:04:05.678Z");
    for (const f of ["bad.md", "none.md"]) fs.utimesSync(path.join(vault, f), past, past);
    const { bundles, messages } = await produce(obsidian, await open(vault), { id: "v" });
    const at = (file: string) => {
      const text = bundles[0].files.find((f) => f.path === file)!.content as string;
      return /^ {2}at: ['"]?([^'"\n]+)/m.exec(text)![1];
    };
    expect(["day.md", "time.md", "zone.md", "bad.md", "none.md"].map(at)).toEqual([
      "2026-01-31T00:00:00Z",
      "2026-01-31T08:30:00Z",
      "2026-01-31T06:30:15Z",
      "2026-01-02T03:04:05Z",
      "2026-01-02T03:04:05Z",
    ]);
    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatchObject({ file: "bad.md" });
  });

  it("leaves out folders, and names one that is not there", async () => {
    const r = await withConfig(
      { exclude: ["templates", "Private/Deep", "Jornal"] },
      {
        "a.md": "![[x.png]] [[t]]",
        "Templates/t.md": "",
        "Private/Deep/x.png": "",
        "Private/b.md": "",
      },
    );
    expect(Object.keys(r.texts).sort()).toEqual([
      "Private/b.md",
      "Private/index.md",
      "a.md",
      "index.md",
    ]);
    expect(r.messages).toContain(`${CONFIG}: names "Jornal", but no file was found there`);
  });

  it("takes only notes with a mark when it says so", async () => {
    const files = {
      "property.md": "---\nokf: true\n---",
      "list.md": "---\nkind: [x, public]\n---",
      "tag.md": "Text #share/web",
      "Public/deep/folder.md": "",
      "no.md": "---\nokf: false\n---\n`#share` #shared %%#share%%",
      "private.md": "---\nokf: true\npublish: false\n---",
    };
    const marks = {
      properties: { okf: true, kind: "public" },
      tags: ["#share"],
      folders: ["Public"],
    };
    const r = await withConfig({ convert: "marked", marks }, files);
    expect(Object.keys(r.texts).filter((f) => !f.endsWith("index.md"))).toEqual([
      "Public/deep/folder.md",
      "list.md",
      "property.md",
      "tag.md",
    ]);
    expect(r.messages).toContain(": 1 notes without a mark were left out");
    expect(Object.keys((await withConfig({ marks }, files)).texts)).toContain("no.md");
    await expect(
      withConfig({ convert: "marked", marks: { tags: ["none"] } }, files),
    ).rejects.toThrow("No note of the vault carries a mark");
  });

  it("makes maps by type, folder and file", async () => {
    const r = await withConfig(
      {
        types: { rename: { MOC: "Overview" } },
        maps: { types: ["moc"], folders: ["Maps"], files: ["Start", "b/Home.md"] },
      },
      {
        "Start.md": "[[a]]",
        "b/Home.md": "[[a]]",
        "b/Start.md": "[[a]]",
        "Maps/m.md": "[[a]]",
        "moc.md": "---\ntype: MOC\n---\n[[a]]",
        "a.md": "",
      },
    );
    expect(
      typesOf(r, "Start.md", "b/Home.md", "b/Start.md", "Maps/m.md", "moc.md", "a.md"),
    ).toEqual(["OKF-Map", "OKF-Map", "Concept", "OKF-Map", "OKF-Map", "Concept"]);
  });

  it("leaves the text of a map as it is", async () => {
    const files = {
      "one.md": "Intro\n\n- [[a]]\n  - [[b]]",
      "two.md": "## A\n\n- [[a]]\n\n## B\n\n- [[b]]",
      "none.md": "See [[a]].",
      "a.md": "",
      "b.md": "",
    };
    const plain = await convert(files);
    const r = await withConfig({ maps: { files: ["one", "two", "none"] } }, files);
    for (const f of ["one.md", "two.md", "none.md"]) {
      expect(r.page(f).data.type).toBe("OKF-Map");
      expect(r.page(f).body).toBe(plain.page(f).body);
    }
    expect(r.messages).toEqual([]);
    expect(await findingsOf(r.texts)).toEqual([]);
  });

  it.each([
    ["{ exclude: [] }", "no valid JSON"],
    ["[]", "the file is an object"],
    [{ excludes: ["Private"] }, 'no key "excludes"'],
    [{ exclude: "Private" }, '"exclude" is a list'],
    [{ exclude: ["/"] }, "no place in the vault"],
    [{ exclude: ["../x"] }, "no place in the vault"],
    [{ types: { default: 1 } }, '"types.default"'],
    [{ types: { rename: { a: 1 } } }, '"types.rename"'],
    [{ maps: { file: [] } }, '"maps" knows no key "file"'],
    [{ marks: { properties: { a: [] } } }, '"marks.properties"'],
    [{ convert: "some" }, '"convert"'],
    [{ convert: "marked" }, "what marks a note"],
    [{ modified: 1 }, '"modified"'],
    [{ description: { fromText: "yes" } }, '"description.fromText"'],
    [{ provenance: { author: "Anna Muster" } }, '"provenance.author"'],
    [{ provenance: { actors: { Anna: "Anna" } } }, '"provenance.actors.Anna"'],
    [{ provenance: { statusMap: { done: "final" } } }, '"provenance.statusMap"'],
    [{ provenance: { reviewedBy: "x" } }, 'no key "reviewedBy"'],
    [{ index: { name: "index" } }, '"index.name"'],
    [{ index: { name: "a/b" } }, '"index.name"'],
    [{ index: { mark: { wasIndex: true } } }, '"index.mark"'],
    [{ index: { mark: {} } }, '"index.mark"'],
    [{ index: { mark: { "x-a": [] } } }, '"index.mark"'],
    [{ index: { type: 1 } }, '"index.type"'],
  ])("ends the conversion with a mistake in it: %j", async (config, text) => {
    await expect(withConfig(config, { "a.md": "" })).rejects.toThrow(text);
  });

  /** The findings of a converted bundle, with a file that was only copied left empty. */
  async function findingsOf(texts: Record<string, string>) {
    const target = tempDir("bundle");
    writeFiles(target, texts);
    const { bundles } = await checkSources([
      { id: "b", kind: "directory", directory: target, layout: "bundle" },
    ]);
    return bundles[0].findings;
  }

  it("takes the description from a property, else from the text", async () => {
    const files = {
      "a.md": "---\nsummary: From   the summary\ndescription: Other\n---\nText",
      "b.md": "---\ndescription: Its own\n---\nText",
      "c.md": "# c\n\n#tag #other\n\n![[a]]\n\nThe *first* [[a|link]]\nof `it`. #tag\n\nMore",
      "d.md": "word ".repeat(60),
      "e.md": "- only a list",
    };
    const at = async (description: unknown) => {
      const r = await withConfig({ description }, files);
      return Object.keys(files).map((f) => r.page(f).data.description);
    };
    expect(await at({ properties: "summary" })).toEqual([
      "From the summary",
      "Its own",
      undefined,
      undefined,
      undefined,
    ]);
    expect(await at({ properties: ["summary"], fromText: true })).toEqual([
      "From the summary",
      "Its own",
      "The first link of it. #tag",
      `${"word ".repeat(40).trim()}…`,
      undefined,
    ]);
  });

  it("fills the provenance from the properties it names", async () => {
    const provenance = {
      actors: { "Anna Muster": "human:anna", Redaktion: "team:docs" },
      author: "human:armin",
      generatedBy: ["Autor"],
      verifiedBy: "geprüft von",
      verifiedAt: "geprüft am",
      sources: ["quelle", "url"],
      status: "stand",
      statusMap: { fertig: "stable", alt: "deprecated" },
      staleAfter: "gültig bis",
      supersededBy: "ersetzt durch",
    };
    const r = await withConfig(
      { modified: "geändert", provenance },
      {
        "a.md": `---
autor: "[[Anna Muster]]"
geändert: 2026-02-01
geprüft von: [anna muster, Redaktion, process:check]
geprüft am: 2026-02-03
quelle: ["[[Book|The book]]", "[[scan.png]]", "Luhmann 1981, p. 3", "[[Gone]]"]
url: https://example.org/x
stand: Alt
gültig bis: 2099-01-01
ersetzt durch: "[[b]]"
---
`,
        "b.md": `---
autor: Unknown Person
geprüft von: Redaktion
stand: halb
ersetzt durch: "[[a]]"
generated: { by: "human:own", at: "2026-01-01T00:00:00Z" }
---
`,
        "c.md": "---\nautor: Unknown Person\n---",
        "Book.md": "",
        "scan.png": "",
      },
    );
    expect(r.page("a.md").data).toMatchObject({
      generated: { by: "human:anna", at: "2026-02-01T00:00:00Z" },
      verified: [
        { by: "human:anna", at: "2026-02-03T00:00:00Z" },
        { by: "team:docs", at: "2026-02-03T00:00:00Z" },
        { by: "process:check", at: "2026-02-03T00:00:00Z" },
      ],
      sources: [
        { resource: "Book.md", title: "The book" },
        { resource: "scan.png", title: "scan.png" },
        { resource: "Luhmann 1981, p. 3" },
        { resource: "Gone" },
        { resource: "https://example.org/x" },
      ],
      status: "deprecated",
      stale_after: "2099-01-01T00:00:00Z",
      superseded_by: "b.md",
    });
    const b = r.page("b.md").data;
    expect(b.generated).toEqual({ by: "human:own", at: "2026-01-01T00:00:00Z" });
    for (const key of ["verified", "status", "superseded_by"])
      expect(b).not.toHaveProperty(key);
    expect(r.page("c.md").data.generated).toMatchObject({ by: "human:armin" });
    expect(r.messages.filter((m) => m.startsWith("b.md"))).toHaveLength(4);
    expect(await findingsOf(r.texts)).toEqual([]);
  });

  it("names the notes whose file changed after a review that counts", async () => {
    const vault = tempDir("vault");
    const review = "reviewed by: human:anna\nreviewed on: 2026-02-03";
    const own = 'generated: { by: "human:own", at: "2026-01-01T00:00:00Z" }';
    const notes: Record<string, [text: string, changed: string]> = {
      "rewritten.md": [`created: 2026-01-01\n${review}`, "2026-03-01T10:00:00Z"],
      "same-day.md": [`created: 2026-01-01\n${review}`, "2026-02-03T18:00:00Z"],
      "outdated.md": [`created: 2026-02-10\n${review}`, "2026-03-01T10:00:00Z"],
      "by-file.md": [review, "2026-03-01T10:00:00Z"],
      "unreviewed.md": ["created: 2026-01-01", "2026-03-01T10:00:00Z"],
      "own.md": [`${own}\n${review}`, "2026-03-01T10:00:00Z"],
    };
    const provenance = { verifiedBy: "reviewed by", verifiedAt: "reviewed on" };
    writeFiles(vault, {
      [CONFIG]: JSON.stringify({ modified: "created", provenance }),
      ...Object.fromEntries(Object.entries(notes).map(([f, [t]]) => [f, `---\n${t}\n---`])),
    });
    for (const [file, [, changed]] of Object.entries(notes)) {
      fs.utimesSync(path.join(vault, file), new Date(changed), new Date(changed));
    }
    const { messages } = await produce(obsidian, await open(vault), { id: "v" });
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toMatch(/a review counts although .*: rewritten\.md$/);
  });

  describe("for an index.md of the vault", () => {
    const files = {
      "index.md": "---\ndescription: All of it\nowner: Anna\n---\nWelcome. [[b/x]]",
      "a/index.md": "---\ntags: [t]\ndescription: About a\n---\nNo link.",
      "a/one.md": "",
      "a/two.md": "---\ndescription: The second\n---",
      "b/index.md": "---\ntype: Overview\nrating: 3\n---\nAbout b. [[one]]",
      "b/x.md": "",
      "d/index.md": "---\n---\n# Our D\n\nFirst [[p]].",
      "d/p.md": "",
      "d/q.md": "---\ndescription: The second\n---",
      "c/y.md": "[[a/index]] [[d/index]]",
    };

    it("makes it a page with a mark when it has properties, else keeps it", async () => {
      const r = await withConfig({}, files);
      expect(r.page("index.md")).toEqual({
        data: { okf_version: "0.3", title: expect.any(String), description: "All of it" },
        body: [
          `* [${r.page("index.md").data.title}](index-note.md) - All of it`,
          "* [a](a/index.md) - About a",
          "* [b](b/index.md)",
          "* [c](c/index.md)",
          "* [Our D](d/index.md)",
        ].join("\n"),
      });
      expect(r.page("index-note.md").data).toMatchObject({
        type: "Concept",
        "x-origin-index": true,
        "x-origin-properties": { description: "All of it", owner: "Anna" },
      });
      expect(r.page("b/index-note.md").data).toMatchObject({
        type: "Overview",
        title: "b",
        "x-origin-index": true,
        "x-origin-properties": { type: "Overview", rating: 3 },
      });
      expect(r.texts["b/index.md"]).toBe("# b\n\n* [b](index-note.md)\n* [x](x.md)\n");
      expect(r.texts["d/index.md"]).toBe(
        "# Our D\n\nFirst [p](p.md).\n\n* [q](q.md) - The second\n",
      );
      expect(r.page("b/x.md").data).not.toHaveProperty("x-origin-index");
      expect(r.page("c/y.md").body).toBe(
        "[a/index](../a/index-note.md) [d/index](../d/index.md)",
      );
      expect(await findingsOf(r.texts)).toEqual([]);
    });

    it("gives all these pages one type, a name and a mark of one's own", async () => {
      const index = {
        type: "OKF-Map",
        name: "About {folder}",
        mark: { "x-kind": "former index" },
      };
      const r = await withConfig({ index, types: { rename: { Overview: "Survey" } } }, files);
      const about = Object.keys(r.texts).filter((f) => /(^|\/)About /.test(f));
      expect(about).toHaveLength(3);
      for (const f of about) {
        expect(r.page(f).data).toMatchObject({ type: "OKF-Map", "x-kind": "former index" });
      }
      expect(r.page("a/About a.md").body).toBe("No link.");
      expect(r.page("b/About b.md").data["x-origin-properties"]).toMatchObject({
        type: "Overview",
      });
    });

    it("makes it a page as a map also without properties", async () => {
      const r = await withConfig({ maps: { files: ["d/index.md"] } }, files);
      expect(r.page("d/index-note.md").data.type).toBe("OKF-Map");
    });

    it("gives it no id", async () => {
      const vault = tempDir("vault");
      writeFiles(vault, files);
      const lines: string[] = [];
      const out = { log: (t: string) => lines.push(t), error: (t: string) => lines.push(t) };
      await idsCommand(["--source", vault], { cwd: "/", out });
      expect(lines.join("\n")).toContain("b/index.md");
      expect(lines.join("\n")).not.toContain("d/index.md");
    });
  });

  it.each([
    "apps/obsidian-okf/README.md",
    "manuals/okf-viewer-documentation/converters/obsidian-configuration.md",
  ])("is shown with every key in %s", (page) => {
    const text = fs.readFileSync(path.join(import.meta.dirname, "../../..", page), "utf8");
    const blocks = [...text.matchAll(/```json\r?\n([\s\S]*?)```/g)].map((m) => m[1]);
    // Every other example of the page has to be a file the converter takes.
    for (const block of blocks) expect(() => parseConfig(block)).not.toThrow();
    const json = blocks.at(-1)!;
    const config = parseConfig(json);
    expect(config.index.type).toBe("OKF-Map");
    expect(Object.keys(JSON.parse(json))).toEqual([
      "convert",
      "marks",
      "exclude",
      "types",
      "maps",
      "modified",
      "description",
      "provenance",
      "index",
    ]);
    for (const key of PROVENANCE_LISTS) expect(config.provenance[key]).not.toEqual([]);
  });

  it("counts for the ids too", async () => {
    const vault = tempDir("vault");
    writeFiles(vault, {
      [CONFIG]: '\uFEFF{ "exclude": ["Templates"] }',
      "a.md": "",
      "Templates/t.md": "",
    });
    const lines: string[] = [];
    const out = { log: (t: string) => lines.push(t), error: (t: string) => lines.push(t) };
    expect(await idsCommand(["--source", vault], { cwd: "/", out })).toBe(0);
    expect(lines[0]).toContain("a.md");
    expect(lines.at(-1)).toContain("1 notes would be changed");
  });
});

describe("the example vault", () => {
  const example = async () =>
    (await produce(obsidian, await open(EXAMPLE), { author: "human:anna" })).bundles;

  it("becomes a bundle without findings, the same as a service and in a folder", async () => {
    const target = tempDir("target");
    await publish(obsidian, await example(), { target });
    const { bundles } = await checkSources([
      { id: "target", kind: "directory", directory: target, layout: "bundle" },
    ]);
    expect(bundles).toMatchObject([{ conformant: true, findings: [], pages: 11 }]);

    const service = await serve({
      converter: obsidian,
      open: () => open(EXAMPLE),
      author: "human:anna",
      port: 0,
    });
    try {
      const { bundles: read, error } = await loadSource(
        { id: "s", kind: "service", url: service.url },
        0,
        { storage: tempDir("storage") },
      );
      expect(error).toBeNull();
      expect(read[0].name).toBe("example-vault");
      for (const [root, other] of [
        [read[0].root, target],
        [target, read[0].root],
      ]) {
        for (const p of fs.readdirSync(root, { recursive: true, encoding: "utf8" })) {
          if (p.startsWith(".") || fs.statSync(path.join(root, p)).isDirectory()) continue;
          expect(fs.readFileSync(path.join(other, p), "utf8"), p).toBe(
            fs.readFileSync(path.join(root, p), "utf8"),
          );
        }
      }
    } finally {
      await service.close();
    }
    // Nothing a reader must not see is in it.
    const all = fs
      .readdirSync(target, { recursive: true, encoding: "utf8" })
      .filter((p) => p.endsWith(".md"))
      .map((p) => fs.readFileSync(path.join(target, p), "utf8"))
      .join("\n");
    expect(all).not.toMatch(/drainpipe|neighbour about the fence/);
  });

  it("runs from the command line", () => {
    const script = path.join(import.meta.dirname, "../src/main.ts");
    const target = tempDir("target");
    const run = (...args: string[]) =>
      execFileSync(
        process.execPath,
        ["--disable-warning=ExperimentalWarning", script, ...args],
        {
          encoding: "utf8",
          env: { ...process.env, INIT_CWD: path.dirname(EXAMPLE) },
        },
      );
    const source = ["--source", "example-vault"];
    expect(run("publish", ...source, "--target", target, "--title", "Garden notes")).toContain(
      "conformant with OKF 0.3",
    );
    expect(fs.readFileSync(path.join(target, "index.md"), "utf8")).toContain("Garden notes");
    expect(run("ids", ...source)).toContain("Every note has its id.");
    expect(run("--help")).toContain("--write");
  });
});

describe("the ids of a vault", () => {
  const lines: string[] = [];
  const out = { log: (t: string) => lines.push(t), error: (t: string) => lines.push(t) };
  const ids = (source: string, ...more: string[]) => {
    lines.length = 0;
    return idsCommand(["--source", source, ...more], { cwd: "/", out });
  };

  it("are written on request only, and a copy gets one of its own", async () => {
    const vault = tempDir("vault");
    const plain = "\uFEFFText\r\nwith lines";
    const kept = "---\n# a comment\ntags:   [a]\n---\nText\n";
    writeFiles(vault, { "a.md": plain, "b.md": kept, "bad.md": "---\na: [\n---\n" });
    const past = new Date("2026-01-02T03:04:05Z");
    fs.utimesSync(path.join(vault, "a.md"), past, past);
    const read = (p: string) => fs.readFileSync(path.join(vault, p), "utf8");

    expect(await ids(vault)).toBe(0);
    expect(lines.at(-1)).toContain("2 notes would be changed");
    expect(read("a.md")).toBe(plain);

    await ids(vault, "--write");
    expect(read("a.md")).toMatch(
      /^\uFEFF---\r\nokf-id: "urn:uuid:[0-9a-f-]{36}"\r\n---\r\nText\r\n/,
    );
    expect(read("b.md")).toMatch(/^---\n# a comment\ntags: {3}\[a\]\nokf-id: "urn:/);
    expect(read("bad.md")).toBe("---\na: [\n---\n");
    expect(fs.statSync(path.join(vault, "a.md")).mtime).toEqual(past);

    const original = read("b.md");
    // Later than the original by any clock of a file system.
    await new Promise((ready) => setTimeout(ready, 30));
    fs.copyFileSync(path.join(vault, "b.md"), path.join(vault, "a copy.md"));
    await ids(vault, "--write");
    expect(lines).toContain("  a copy.md: a copy, gets an id of its own");
    expect(lines.at(-1)).toBe("1 notes were changed.");
    expect(read("b.md")).toBe(original);
    expect(read("a copy.md")).not.toBe(original);
    await ids(vault);
    expect(lines.at(-1)).toBe("Every note has its id.");
  });

  it("stay out of a repository and need a folder", async () => {
    expect(await ids("https://example.org/vault.git", "--write")).toBe(2);
    expect(await ids("/nowhere")).toBe(1);
    expect(withId("Text", "urn:x:1")).toBe('---\nokf-id: "urn:x:1"\n---\nText');
  });
});
