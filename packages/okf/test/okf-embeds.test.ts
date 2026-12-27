import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { bodyEmbeds, embedText, mayEmbed, resolvedBody } from "@okfmono/okf/embeds";
import { extensionSet } from "@okfmono/okf/extensions";
import { sections } from "@okfmono/okf/markdown";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/**
 * Embeds: a link with the title `embed`, alone in its paragraph, takes in a
 * concept of the same bundle. What cannot be embedded stays a link and
 * becomes a finding.
 */

afterEach(() => cleanUp());

const ROOT = `---\nokf_version: "0.3"\ntitle: Test\n---\n\n# Test\n`;
const page = (title: string, body: string) =>
  `---\ntype: Thing\ntitle: ${title}\n---\n\n# ${title}\n\n${body}\n`;

const read = (files: Record<string, string>, on?: string[]) =>
  readBundle(makeBundle(files), "bundle", on ? { extensions: extensionSet(on) } : {});
const found = (b: ReturnType<typeof read>) =>
  b.findings
    .filter((f) => f.code.startsWith("embed-"))
    .map((f) => `${f.code} ${f.file}:${f.line}`);

describe("an embed", () => {
  it("is a link with the title embed that stands alone in its paragraph", () => {
    const b = read({
      "index.md": ROOT,
      "a.md": page(
        "A",
        [
          '[Part](parts/b.md "embed")',
          "",
          "1. A step.",
          "",
          '   [Part again](parts/b.md#use "Embed")',
          "",
          "See [the part](parts/b.md) and [by reference][p].",
          "",
          "[By reference][p]",
          "",
          '[p]: parts/b.md "embed"',
        ].join("\n"),
      ),
      "parts/b.md": page("B", "Intro.\n\n## Use\n\nUse it.\n\n## Care\n\nClean it."),
    });
    expect(b.embeds.map((e) => [e.from, e.file, e.fragment, e.line, e.indent])).toEqual([
      ["a.md", "parts/b.md", null, 8, 0],
      ["a.md", "parts/b.md", "use", 12, 3],
      ["a.md", "parts/b.md", null, 16, 0],
    ]);
    // The reference in running text has the title too.
    expect(found(b)).toEqual(["embed-inline a.md:14"]);
    // An embed is a link, and an edge of its own kind besides.
    expect(b.edges.map((e) => e.kind)).toEqual(["link", "embed"]);
  });

  it("stays a link and becomes a finding where it cannot be embedded", () => {
    const b = read({
      "index.md": ROOT,
      "image.png": "x",
      "a.md": page(
        "A",
        [
          '[The index](index.md "embed")',
          "",
          '[An image](image.png "embed")',
          "",
          '[Outside](https://example.com/ "embed")',
          "",
          '[Gone](gone.md "embed")',
          "",
          '[No section](b.md#nothing "embed")',
          "",
          'In a sentence [b](b.md "embed") it is a link.',
        ].join("\n"),
      ),
      "b.md": page("B", "Text."),
    });
    expect(b.embeds).toEqual([]);
    expect(found(b)).toEqual([
      "embed-target a.md:8",
      "embed-target a.md:10",
      "embed-target a.md:12",
      "embed-inline a.md:18",
      "embed-section a.md:16",
    ]);
    // The broken link is the finding it always was.
    expect(b.findings.filter((f) => f.code === "link-broken")).toHaveLength(1);
  });

  it("reports a circle once and a chain that is too deep where it begins", () => {
    const embed = (to: string) => `[x](${to}.md "embed")`;
    const b = read({
      "index.md": ROOT,
      "a.md": page("A", embed("b")),
      "b.md": page("B", embed("a")),
      "self.md": page("Self", embed("self")),
      "c1.md": page("C1", embed("c2")),
      "c2.md": page("C2", embed("c3")),
      "c3.md": page("C3", embed("c4")),
      "c4.md": page("C4", embed("c5")),
      "c5.md": page("C5", "The end."),
    });
    expect(found(b).sort()).toEqual([
      "embed-cycle a.md:8",
      "embed-cycle self.md:8",
      "embed-depth c1.md:8",
    ]);
  });

  it("leaves no trace while the extension is off", () => {
    const b = read(
      {
        "index.md": ROOT,
        "a.md": page("A", 'In a sentence [b](b.md "embed").\n\n[b](b.md "embed")'),
        "b.md": page("B", "Text."),
      },
      ["maps", "hazards", "scp"],
    );
    expect(b.embeds).toEqual([]);
    expect(found(b)).toEqual([]);
    expect(b.edges.map((e) => e.kind)).toEqual(["link"]);
  });
});

describe("the text of an embed", () => {
  const body =
    "# B\n\nIntro.\n\n## Use\n\nUse it.\n\n### Often\n\nDaily.\n\n## Use\n\nAgain.\n";

  it("is the body without its title, or one section with its heading", () => {
    expect(embedText(body, "B", null)).toBe(body.slice(5));
    expect(embedText(body, "B", "use")).toBe("## Use\n\nUse it.\n\n### Often\n\nDaily.\n");
    expect(embedText(body, "B", "often")).toBe("### Often\n\nDaily.\n");
    expect(embedText(body, "B", "use-2")).toBe("## Use\n\nAgain.\n");
    expect(embedText(body, "B", "b")).toBeNull();
    expect(sections(body, "Other").map((s) => s.id)).toEqual(["b", "use", "often", "use-2"]);
    const marked = "## The *big*\\_one `x` [link](a.md) ![alt](b.png)\n";
    expect(sections(marked, "B").map((s) => s.heading)).toEqual(["The big_one x link"]);
  });

  it("is set in up to three levels deep and never in a circle", () => {
    expect(mayEmbed(["a"], "b")).toBe(true);
    expect(mayEmbed(["a", "b", "c"], "d")).toBe(true);
    expect(mayEmbed(["a", "b", "c", "d"], "e")).toBe(false);
    expect(mayEmbed(["a", "b"], "a")).toBe(false);

    const pages: Record<string, string> = {
      "a.md": '# A\n\n1. Step.\n\n   [b](b.md "embed")\n\n[a](a.md "embed")\n',
      "b.md": '# B\n\nFrom b.\n\n[c](c.md#part "embed")\n',
      "c.md": "# C\n\nNot this.\n\n## Part\n\nFrom c.\n",
    };
    const files = {
      pages: new Set(Object.keys(pages)),
      assets: new Set<string>(),
      dirs: new Set([""]),
      legacy: false,
    };
    const source = (f: string) =>
      f in pages ? { body: pages[f], title: f[0].toUpperCase(), concept: true } : null;
    expect(resolvedBody("a.md", source, files)).toBe(
      [
        "# A",
        "",
        "1. Step.",
        "",
        "   <!-- embed: b.md -->",
        "",
        "   From b.",
        "",
        "   <!-- embed: c.md#part -->",
        "",
        "   ## Part",
        "",
        "   From c.",
        "",
        "   <!-- /embed: c.md#part -->",
        "",
        "   <!-- /embed: b.md -->",
        "",
        '[a](a.md "embed")',
        "",
      ].join("\n"),
    );
    expect(bodyEmbeds(pages["a.md"], "a.md", files, () => true).embeds).toHaveLength(2);
    expect(
      bodyEmbeds('Text.\n\n[Gone](gone.md "embed")', "a.md", files, () => true).broken,
    ).toEqual([{ raw: "gone.md", start: 7 }]);
  });
});
