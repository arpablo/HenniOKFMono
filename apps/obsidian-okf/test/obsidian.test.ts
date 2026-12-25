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
  it("become the front matter, with those OKF does not know as x-obsidian", async () => {
    const r = await convert(
      {
        "Lamp.md":
          "---\ntags: [a, '#b/c']\naliases: [L]\nstatus: in progress\nrating: 5\ndescription: A lamp\nempty:\nmy key: x\nx-own: 1\nsources: [book]\n---\n#A and #d/e, no#tag, #1, `#code`",
      },
      { author: "human:anna" },
    );
    const { data } = r.page("Lamp.md");
    expect(data).toMatchObject({
      type: "Note",
      title: "Lamp",
      description: "A lamp",
      tags: ["a", "b/c", "d/e"],
      "x-obsidian-aliases": ["L"],
      "x-obsidian-status": "in progress",
      "x-obsidian-rating": 5,
      "x-obsidian-my-key": "x",
      "x-obsidian-sources": ["book"],
      "x-own": 1,
      generated: { by: "human:anna" },
    });
    expect(Object.keys(data)).not.toContain("x-obsidian-empty");
    // Without an author nobody is named.
    expect((await convert({ "a.md": "" })).page("a.md").data).toEqual({
      type: "Note",
      title: "a",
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
      "a/Index.md": "Mine",
      "a/index-note.md": "Taken",
      "log.md": "[[a/Index]]",
    });
    expect(Object.keys(r.texts).sort()).toEqual([
      "a/Index-note-2.md",
      "a/index-note.md",
      "a/index.md",
      "index.md",
      "log-note.md",
    ]);
    expect(r.page("log-note.md").body).toBe("[a/Index](a/Index-note-2.md)");
  });

  it("need a name that can stand in an address", async () => {
    await expect(convert({ "a.md": "" }, { id: null })).resolves.toBeDefined();
    const vault = path.join(tempDir("vault"), "木");
    writeFiles(vault, { "a.md": "" });
    await expect(produce(obsidian, await open(vault))).rejects.toThrow("--id");
  });
});

describe("the example vault", () => {
  const example = async () =>
    (await produce(obsidian, await open(EXAMPLE, ["Templates"]), { author: "human:anna" }))
      .bundles;

  it("becomes a bundle without findings, the same as a service and in a folder", async () => {
    const target = tempDir("target");
    await publish(obsidian, await example(), { target });
    const { bundles } = await checkSources([
      { id: "target", kind: "directory", directory: target, layout: "bundle" },
    ]);
    expect(bundles).toMatchObject([{ conformant: true, findings: [], pages: 11 }]);

    const service = await serve({
      converter: obsidian,
      open: () => open(EXAMPLE, ["Templates"]),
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
    expect(run("ids", ...source, "--exclude", "Templates")).toContain("Every note has its id.");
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
