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
import { CONFIG_FILE, parseConfig } from "../src/config.ts";
import { ORIGIN_KEY, csv } from "../src/converter.ts";
import { parseTable } from "../src/table.ts";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/** The converter for tables in CSV files. */

afterAll(cleanUp);

const EXAMPLE = path.join(import.meta.dirname, "../example-table");
const open = (source: string) => openSource({ source, cache: source });

/** Converts a table; gives the texts of the bundle and what was reported. */
async function convert(table: string, config: object = {}, more: Record<string, string> = {}) {
  const folder = tempDir("table");
  writeFiles(folder, { "list.csv": table, [CONFIG_FILE]: JSON.stringify(config), ...more });
  const { bundles, messages } = await produce(csv, await open(folder), { id: "list" });
  const texts = Object.fromEntries(bundles[0].files.map((f) => [f.path, String(f.content)]));
  const page = (p: string) => {
    const fm = parseFrontMatter(texts[p]);
    if (fm.state !== "ok") throw new Error(`${p}: ${fm.state}`);
    return { data: fm.data, body: fm.body.trim() };
  };
  return { texts, page, messages: messages.map((m) => m.text) };
}

describe("reading a table", () => {
  const parse = (text: string, delimiter: string | null = null) => {
    const messages: string[] = [];
    const table = parseTable(text, { delimiter, report: (t) => messages.push(t) });
    return { ...table, messages };
  };

  it("reads quotes, line breaks in cells, empty lines and a byte order mark", () => {
    const { columns, rows } = parse(
      '\uFEFFname,note\r\nA,"one, ""two""\r\nthree"\r\n\r\n , \r\n"B" ,last',
    );
    expect(columns).toEqual(["name", "note"]);
    expect(rows).toEqual([
      { line: 2, cells: { name: "A", note: 'one, "two"\nthree' } },
      { line: 6, cells: { name: "B", note: "last" } },
    ]);
  });

  it.each([
    [";", 'a;"b,c,d,e"\n1;2'],
    ["\t", "a\tb\n1\t2"],
    ["|", "a|b\n1|2"],
  ])("finds the delimiter %j in the first line", (_, text) => {
    expect(Object.values(parse(text).rows[0].cells)).toEqual(["1", "2"]);
  });

  it("takes the delimiter that is named", () => {
    expect(parse("a:b,c\n1:2", ":").columns).toEqual(["a", "b,c"]);
  });

  it("leaves out a row whose cells moved, and keeps one that is short", () => {
    const { rows, messages } = parse("a,b\n1,2,3\n4\n5,6,,");
    expect(rows.map((r) => r.cells)).toEqual([{ a: "4" }, { a: "5", b: "6" }]);
    expect(messages).toEqual([expect.stringMatching(/^line 2 has a cell without a column/)]);
  });

  it("names a file that is not UTF-8", () => {
    expect(parse("a\nM\uFFFDller").messages).toEqual([expect.stringContaining("UTF-8")]);
  });

  it.each([
    ["", /names no columns/],
    ["a,A\n1,2", /two columns "A"/],
    ['a\n"open', /line 2 is never closed/],
  ])("refuses %j", (text, reason) => {
    expect(() => parse(text)).toThrow(reason);
  });
});

describe("the configuration", () => {
  it.each([
    ["{", /no valid JSON/],
    ['{"folders":"a"}', /knows no key "folders"/],
    ['{"table":{"delimiter":";;"}}', /one character/],
    ['{"tags":[1]}', /"tags" is a text or a list/],
    ['{"maps":[{"title":"A"}]}', /needs "title" and "groupBy"/],
    ['{"provenance":{"author":"Anna Miller"}}', /needs an actor/],
    ['{"provenance":{"statusMap":{"old":"gone"}}}', /not to "gone"/],
  ])("refuses %s", (json, reason) => {
    expect(() => parseConfig(json)).toThrow(reason);
  });

  it("refuses a column the table does not have", async () => {
    await expect(convert("name\nA", { tags: ["kind"] })).rejects.toThrow(
      /no column "kind", only name/,
    );
  });

  it("finds a column without regard to case", async () => {
    const { page } = await convert("Name,Kind\nA,x", { title: "name", tags: ["KIND"] });
    expect(page("a.md").data.tags).toEqual(["x"]);
  });
});

describe("the pages", () => {
  it("need no configuration", async () => {
    const { page, texts } = await convert("name,web site\nPlain <b> *A*,https://a.example/x_y");
    const { data, body } = page("plain-b-a.md");
    expect(data).toMatchObject({
      type: "Concept",
      title: "Plain <b> *A*",
      [ORIGIN_KEY]: { name: "Plain <b> *A*", "web site": "https://a.example/x_y" },
    });
    expect(body).toBe("* **Web site:** <https://a.example/x_y>");
    expect(texts["index.md"]).toContain("* [Plain \\<b\\> \\*A\\*](plain-b-a.md)");
  });

  it("get names of their own, also beside index and log", async () => {
    const { texts, messages } = await convert(
      "name,group\nIndex,\nA,One\nA,one\nA,Two\n東京,\n,One",
      { folder: "group" },
    );
    expect(Object.keys(texts).sort()).toEqual(
      [
        "index-page.md",
        "index.md",
        "one/a-2.md",
        "one/a.md",
        "one/index.md",
        "two/a.md",
        "two/index.md",
        "東京.md",
      ].sort(),
    );
    expect(texts["one/index.md"]).toMatch(/^# One\n/);
    expect(messages).toEqual([
      'line 4 repeats "A"; its page is one/a-2.md',
      'line 7 has nothing in "name" and was left out',
    ]);
  });

  it("link rows by their title, and a value without a row stays text", async () => {
    const { page, messages } = await convert(
      "name,group,with\nA,One,b; C; https://c.example\nB,Two,",
      { folder: "group", links: ["with"], body: { facts: ["with"] } },
    );
    expect(page("one/a.md").body).toBe("* **With:** [B](../two/b.md), C, <https://c.example>");
    expect(messages).toEqual([
      'line 2 (A): "C" in "with" is no row of the table and stays text',
    ]);
  });

  it("carry the provenance the columns give, and nothing guessed", async () => {
    const { page, messages } = await convert(
      [
        "name,who,when,state,next,source",
        "A,Anna,2026-01-31,old,B,https://a.example; A book",
        "B,Nobody,31.01.2026,odd,A,",
        "C,Anna,,,,",
      ].join("\n"),
      {
        modified: "when",
        provenance: {
          author: "team:x",
          actors: { anna: "human:anna" },
          verifiedBy: "who",
          verifiedAt: "when",
          sources: "source",
          status: "state",
          statusMap: { Old: "deprecated" },
          supersededBy: "next",
        },
      },
    );
    const at = "2026-01-31T00:00:00Z";
    expect(page("a.md").data).toMatchObject({
      status: "deprecated",
      superseded_by: "b.md",
      generated: { by: "team:x", at },
      verified: [{ by: "human:anna", at }],
      sources: [{ resource: "https://a.example" }, { resource: "A book" }],
    });
    for (const key of ["status", "superseded_by", "verified"]) {
      expect(page("b.md").data).not.toHaveProperty(key);
    }
    expect(page("c.md").data).not.toHaveProperty("verified");
    expect(messages).toEqual([
      'line 3 (B): the status "odd" has no place in provenance.statusMap',
      "line 3 (B): names a successor, which counts only with the status deprecated",
      'line 3 (B): "when" holds "31.01.2026", no date such as 2026-01-31',
      'line 3 (B): "Nobody" in "who" is no actor; name one under provenance.actors',
      "line 4 (C): names who verified it without a date, so it does not count as verified",
    ]);
  });

  it("take type, description, address and text from their columns", async () => {
    const { page } = await convert(
      "name,kind,short,url,long\nA,tool,Does it,https://a.example,Use **it**.",
      {
        types: { column: "kind", rename: { Tool: "Software" } },
        description: { columns: "short" },
        resource: "url",
        body: { text: "long", facts: [] },
      },
    );
    expect(page("a.md")).toMatchObject({
      data: { type: "Software", description: "Does it", resource: "https://a.example" },
      body: "Use **it**.",
    });
  });
});

it("a map groups the rows by a column, those without a value last", async () => {
  const { page } = await convert("name,task\nB,Write\nA,write\nC,\nD,Read", {
    maps: [{ title: "By task", groupBy: "task" }],
  });
  const { data, body } = page("by-task.md");
  expect(data.type).toBe("OKF-Map");
  expect(body).toBe(
    "## Read\n\n* [D](d.md)\n\n## Write\n\n* [A](a.md)\n* [B](b.md)\n\n## Without task\n\n* [C](c.md)",
  );
});

describe("the table of a source", () => {
  it("has to be named among several", async () => {
    const more = { "other.csv": "name\nB" };
    await expect(convert("name\nA", {}, more)).rejects.toThrow(/several CSV files/);
    const { texts } = await convert("name\nA", { table: { file: "other.csv" } }, more);
    expect(texts).toHaveProperty(["b.md"]);
  });

  it("must hold a row", async () => {
    await expect(convert("name\n")).rejects.toThrow(/has no rows/);
  });
});

describe("the example table", () => {
  it("becomes a bundle without a finding, and a second run changes nothing", async () => {
    const target = tempDir("target");
    const run = async () => {
      const { bundles, messages } = await produce(csv, await open(EXAMPLE));
      expect(messages).toEqual([]);
      return publish(csv, bundles, { target });
    };
    expect((await run()).written).toContain("raised-bed/mint.md");
    const { bundles, problems } = await checkSources([
      { id: "example", kind: "directory", directory: target, layout: "bundle" },
    ]);
    expect(problems).toEqual([]);
    // Marigold changed after its review, Tomato before it.
    expect(bundles).toMatchObject([
      {
        title: "Garden plants",
        findings: [{ code: "verification-outdated", file: "raised-bed/marigold.md" }],
      },
    ]);
    const dates = (file: string) =>
      fs
        .readFileSync(path.join(target, file), "utf8")
        .match(/(?<=^ .*at: .*)\d{4}-\d\d-\d\d/gm);
    expect(dates("raised-bed/marigold.md")).toEqual(["2026-06-14", "2026-05-20"]);
    expect(dates("raised-bed/tomato.md")).toEqual(["2026-05-28", "2026-06-02"]);
    expect(await run()).toMatchObject({ written: [], removed: [] });
  });

  it("is read by the viewer as a web service", async () => {
    const running = await serve({ converter: csv, open: () => open(EXAMPLE), port: 0 });
    try {
      const { bundles, findings } = await loadSource(
        { id: "table", kind: "service", url: running.url },
        0,
        { storage: tempDir("storage") },
      );
      expect(findings).toEqual([]);
      expect(bundles.map((b) => b.name)).toEqual(["example-table"]);
    } finally {
      await running.close();
    }
  });
});
