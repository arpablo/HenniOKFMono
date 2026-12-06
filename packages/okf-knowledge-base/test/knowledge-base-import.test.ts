import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import {
  type ImportOptions,
  ID_KEY,
  ORIGIN_KEY,
  importInto,
  introductionOf,
} from "@okfmono/okf-knowledge-base/import";
import { rewriteLinks } from "@okfmono/okf-knowledge-base/links";
import { cleanUp, tempDir } from "../../../test-support/helpers";

/**
 * The import into the knowledge base bundle, on the example of two original
 * bundles that share "Daily cleaning" and differ in "Descaling".
 */

const TYPES: Record<string, { folder: string; name: string }> = {
  Procedure: { folder: "procedure", name: "Procedure" },
  "How-to": { folder: "procedure", name: "Procedure" },
  Reference: { folder: "reference", name: "Reference" },
};

function options(slug: string, more: Partial<ImportOptions> = {}): ImportOptions {
  return { slug, mapType: (t) => TYPES[t] ?? null, ...more };
}

function put(root: string, file: string, content: string | Buffer) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

const CLEANING = `---
type: Procedure
title: Daily cleaning
description: Cleaning the portafilter after use.
---

After each shot, knock out the puck over the knock box.

![A portafilter over a knock box](../images/knock-box.jpg)
`;

function descaling(ml: number, minutes: number, type = "Procedure") {
  return `---
type: ${type}
title: Descaling
description: The descaling programme step by step.
---

Fill in ${ml} ml and wait ${minutes} minutes. Then do the [daily cleaning](daily-cleaning.md).
`;
}

function original(
  dir: string,
  name: string,
  title: string,
  more: { license?: string; data?: boolean; ml: number; minutes: number; type?: string },
) {
  const root = path.join(dir, name);
  put(
    root,
    "index.md",
    `---\nokf_version: "0.3"\ntitle: ${title}\ndescription: Operating manual.\n${
      more.license ? `license: ${more.license}\n` : ""
    }---\n\n${more.data ? "* [Technical data](technical-data.md) - Figures.\n" : ""}* [Cleaning and care](care/index.md)\n`,
  );
  put(
    root,
    "care/index.md",
    `# Cleaning and care\n\n${
      more.data ? "Clean the machine every day and descale it every three months.\n\n" : ""
    }* [Daily cleaning](daily-cleaning.md) - Cleaning the portafilter after use.\n* [Descaling](descaling.md) - The descaling programme step by step.\n`,
  );
  put(root, "care/daily-cleaning.md", CLEANING);
  put(root, "care/descaling.md", descaling(more.ml, more.minutes, more.type));
  put(root, "images/knock-box.jpg", Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  if (more.data) {
    put(
      root,
      "technical-data.md",
      "---\ntype: Reference\ntitle: Technical data\n---\n\n15 bar.\n",
    );
  }
  return root;
}

function setUp() {
  const dir = tempDir("kbb");
  const s1 = original(dir, "fina-s1", "Espresso machine Fina S1", {
    license: "CC-BY-4.0",
    data: true,
    ml: 250,
    minutes: 40,
  });
  const s2 = original(dir, "fina-s2", "Espresso machine Fina S2", {
    license: "CC-BY-4.0",
    ml: 200,
    minutes: 30,
    type: "How-to",
  });
  const kb = path.join(dir, "knowledge-base");
  fs.mkdirSync(kb);
  return { dir, s1, s2, kb };
}

const read = (root: string, file: string) => fs.readFileSync(path.join(root, file), "utf8");
const data = (root: string, file: string) => {
  const fm = parseFrontMatter(read(root, file));
  if (fm.state !== "ok") throw new Error(`${file} has no front matter`);
  return fm.data;
};
function tree(root: string, dir = ""): string[] {
  return fs
    .readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? tree(root, path.posix.join(dir, e.name))
        : [path.posix.join(dir, e.name)],
    )
    .sort();
}

afterEach(cleanUp);

describe("the import into the knowledge base bundle", () => {
  it("writes the pages by type, with identity, origin, a map and an introduction", () => {
    const { s1, kb } = setUp();
    const result = importInto(kb, s1, options("fina-s1"));
    expect(result.state).toBe("done");
    if (result.state !== "done") return;
    expect(result.counts).toEqual({ added: 4, joined: 0, same: 0, changed: 0, skipped: 0 });
    expect(result.findings).toEqual([]);
    expect(tree(kb)).toEqual([
      "images/knock-box.jpg",
      "index.md",
      "introduction/care.md",
      "introduction/index.md",
      "map/fina-s1.md",
      "map/index.md",
      "procedure/daily-cleaning.md",
      "procedure/descaling.md",
      "procedure/index.md",
      "reference/index.md",
      "reference/technical-data.md",
    ]);
    const cleaning = data(kb, "procedure/daily-cleaning.md");
    expect(cleaning.type).toBe("Procedure");
    expect(cleaning[ID_KEY]).toMatch(/^[0-9a-f-]{36}$/);
    expect(cleaning[ORIGIN_KEY]).toEqual([
      {
        bundle: "fina-s1",
        path: "care/daily-cleaning.md",
        type: "Procedure",
        text: expect.stringMatching(/^[0-9a-f]{32}$/),
      },
    ]);
    // The image and the link lead to the new places.
    expect(read(kb, "procedure/daily-cleaning.md")).toContain("](../images/knock-box.jpg)");
    expect(read(kb, "procedure/descaling.md")).toContain("[daily cleaning](daily-cleaning.md)");
    expect(read(kb, "map/fina-s1.md")).toContain(
      [
        "* [Technical data](../reference/technical-data.md)",
        "* Cleaning and care",
        "  * [Cleaning and care](../introduction/care.md)",
        "  * [Daily cleaning](../procedure/daily-cleaning.md)",
        "  * [Descaling](../procedure/descaling.md)",
      ].join("\n"),
    );
    expect(read(kb, "introduction/care.md")).toContain(
      "Clean the machine every day and descale it every three months.",
    );
    const root = data(kb, "index.md");
    expect(root).toMatchObject({
      okf_version: "0.3",
      title: "Knowledge base",
      description: "Imported from Espresso machine Fina S1.",
      license: "CC-BY-4.0",
    });
    // The bundle is ordinary OKF 0.3: it reads without a finding.
    expect(readBundle(kb, "knowledge-base").findings).toEqual([]);
  });

  it("joins the same page of a second bundle and keeps what differs apart", () => {
    const { s1, s2, kb } = setUp();
    importInto(kb, s1, options("fina-s1"));
    const id = data(kb, "procedure/daily-cleaning.md")[ID_KEY];
    const result = importInto(kb, s2, options("fina-s2"));
    expect(result.state).toBe("done");
    if (result.state !== "done") return;
    expect(result.counts).toEqual({ added: 1, joined: 1, same: 0, changed: 0, skipped: 0 });
    expect(result.findings.map((f) => f.code)).toEqual(["name-collision"]);
    // "Daily cleaning" is one information object with two origins.
    const cleaning = data(kb, "procedure/daily-cleaning.md");
    expect(cleaning[ID_KEY]).toBe(id);
    expect((cleaning[ORIGIN_KEY] as { bundle: string }[]).map((o) => o.bundle)).toEqual([
      "fina-s1",
      "fina-s2",
    ]);
    // "Descaling" is two: each file has the name of its origin, also in the first map.
    expect(tree(kb).filter((f) => f.startsWith("procedure/"))).toEqual([
      "procedure/daily-cleaning.md",
      "procedure/descaling-fina-s1.md",
      "procedure/descaling-fina-s2.md",
      "procedure/index.md",
    ]);
    expect(data(kb, "procedure/descaling-fina-s2.md").type).toBe("Procedure");
    expect(
      (data(kb, "procedure/descaling-fina-s2.md")[ORIGIN_KEY] as { type: string }[])[0].type,
    ).toBe("How-to");
    expect(read(kb, "map/fina-s1.md")).toContain("(../procedure/descaling-fina-s1.md)");
    expect(read(kb, "map/fina-s2.md")).toContain(
      [
        "* Cleaning and care",
        "  * [Daily cleaning](../procedure/daily-cleaning.md)",
        "  * [Descaling](../procedure/descaling-fina-s2.md)",
      ].join("\n"),
    );
    expect(data(kb, "index.md").description).toBe(
      "Imported from Espresso machine Fina S1 and Espresso machine Fina S2.",
    );
    expect(readBundle(kb, "knowledge-base").findings).toEqual([]);
  });

  it("recognizes what is there when a bundle is imported again", () => {
    const { s1, s2, kb } = setUp();
    importInto(kb, s1, options("fina-s1"));
    importInto(kb, s2, options("fina-s2"));
    const before = Object.fromEntries(tree(kb).map((f) => [f, read(kb, f)]));
    const again = importInto(kb, s1, options("fina-s1"));
    expect(again.state === "done" && again.counts).toEqual({
      added: 0,
      joined: 0,
      same: 4,
      changed: 0,
      skipped: 0,
    });
    expect(Object.fromEntries(tree(kb).map((f) => [f, read(kb, f)]))).toEqual(before);
    // Another text in the original: the knowledge base keeps its text and says so.
    put(
      s1,
      "technical-data.md",
      "---\ntype: Reference\ntitle: Technical data\n---\n\n9 bar.\n",
    );
    const changed = importInto(kb, s1, options("fina-s1"));
    expect(changed.state === "done" && changed.counts.changed).toBe(1);
    expect(changed.findings.map((f) => f.code)).toEqual(["origin-changed"]);
    expect(read(kb, "reference/technical-data.md")).toContain("15 bar.");
  });

  it("gives one file per target when a link resolves differently per map", () => {
    const { s1, s2, kb } = setUp();
    const hint =
      "---\ntype: Reference\ntitle: Hint\n---\n\nSee [descaling](care/descaling.md).\n";
    put(s1, "hint.md", hint);
    put(s2, "hint.md", hint);
    importInto(kb, s1, options("fina-s1"));
    const result = importInto(kb, s2, options("fina-s2"));
    expect(result.findings.map((f) => f.code).sort()).toEqual([
      "name-collision",
      "split-by-link",
    ]);
    expect(read(kb, "reference/hint.md")).toContain("(../procedure/descaling-fina-s1.md)");
    expect(read(kb, "reference/hint-fina-s2.md")).toContain(
      "(../procedure/descaling-fina-s2.md)",
    );
    expect(data(kb, "reference/hint-fina-s2.md")[ID_KEY]).toBe(
      data(kb, "reference/hint.md")[ID_KEY],
    );
    expect(readBundle(kb, "knowledge-base").findings).toEqual([]);
  });

  it("reports a type that is not assigned and a page without a type", () => {
    const { s1, kb } = setUp();
    put(s1, "note.md", "---\ntype: Memo\ntitle: Note\n---\n\nA note.\n");
    put(s1, "plain.md", "Only text, see [the note](note.md).\n");
    put(
      s1,
      "care/descaling.md",
      descaling(250, 40).replace("(daily-cleaning.md)", "(../plain.md)"),
    );
    const result = importInto(kb, s1, options("fina-s1"));
    expect(result.findings.map((f) => `${f.code} ${f.path}`).sort()).toEqual([
      "page-without-type plain.md",
      "target-missing care/descaling.md",
      "type-not-assigned note.md",
    ]);
    expect(data(kb, "memo/note.md").type).toBe("Memo");
    expect(fs.existsSync(path.join(kb, "plain.md"))).toBe(false);
  });

  it("imports nothing while the licenses differ and the user has not chosen", () => {
    const { dir, s1, kb } = setUp();
    const s3 = original(dir, "fina-s3", "Fina S3", { license: "MIT", ml: 1, minutes: 1 });
    importInto(kb, s1, options("fina-s1"));
    const before = tree(kb);
    const blocked = importInto(kb, s3, options("fina-s3"));
    expect(blocked).toMatchObject({ state: "blocked", licenses: ["CC-BY-4.0", "MIT"] });
    expect(blocked.findings.map((f) => f.code)).toEqual(["different-licenses"]);
    expect(tree(kb)).toEqual(before);
    const chosen = importInto(kb, s3, options("fina-s3", { license: "MIT" }));
    expect(chosen.state).toBe("done");
    expect(data(kb, "index.md").license).toBe("MIT");
  });

  it("takes the images of a warning block and the path fields of the front matter along", () => {
    const { s1, kb } = setUp();
    put(s1, "images/alert.svg", '<svg xmlns="http://www.w3.org/2000/svg"/>');
    put(s1, "data/figures.csv", "bar;15\n");
    put(
      s1,
      "care/old-cleaning.md",
      [
        "---",
        "type: Procedure",
        "title: Old cleaning",
        "status: deprecated",
        "superseded_by: /care/daily-cleaning.md",
        "sources:",
        "  - { resource: ../data/figures.csv, title: Figures }",
        "  - resource: the service manual, chapter 3",
        "---",
        "",
        "```warning",
        "level: caution",
        "signal: CAUTION",
        "sign: ../images/alert.svg",
        "",
        "Hot surface.",
        "```",
        "",
      ].join("\n"),
    );
    const result = importInto(kb, s1, options("fina-s1"));
    expect(result.findings).toEqual([]);
    const page = read(kb, "procedure/old-cleaning.md");
    expect(page).toContain('superseded_by: "daily-cleaning.md"');
    expect(page).toContain('{ resource: "../files/figures.csv", title: Figures }');
    expect(page).toContain("  - resource: the service manual, chapter 3");
    expect(page).toContain("sign: ../images/alert.svg\n\nHot surface.");
    expect(fs.existsSync(path.join(kb, "images/alert.svg"))).toBe(true);
    expect(fs.existsSync(path.join(kb, "files/figures.csv"))).toBe(true);
    expect(readBundle(kb, "knowledge-base").findings).toEqual([]);
  });

  it("never changes the original", () => {
    const { s1, kb } = setUp();
    const before = Object.fromEntries(tree(s1).map((f) => [f, read(s1, f)]));
    importInto(kb, s1, options("fina-s1"));
    expect(Object.fromEntries(tree(s1).map((f) => [f, read(s1, f)]))).toEqual(before);
  });
});

describe("the parts of the import", () => {
  it("takes the text of an index beside its list as the introduction", () => {
    expect(introductionOf("# Care\n\n* [A](a.md) - first\n* [B](b.md)\n")).toBe("");
    expect(
      introductionOf("# Care\n\nRead this first.\n\n* [A](a.md)\n\n1. a plain point\n"),
    ).toBe("Read this first.\n\n1. a plain point\n");
  });

  it("changes only the targets of links, images and definitions", () => {
    const body =
      'See [a](a.md#top "t"), ![b](<b c.png>) and [c][ref], not `[d](d.md)`.\n\n[ref]: c.md\n';
    expect(rewriteLinks(body, (v) => (v.startsWith("http") ? null : `x/${v}`))).toBe(
      'See [a](x/a.md#top "t"), ![b](<x/b c.png>) and [c][ref], not `[d](d.md)`.\n\n[ref]: x/c.md\n',
    );
  });
});
