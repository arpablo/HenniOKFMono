import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance } from "@okfmono/okf/findings";
import { canonicalLang, isUrn, urnKey } from "@okfmono/okf/scp";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/**
 * The OKF Structured Concept Profile, draft 0.1 (`manuals/okf-structured-concept-profile`):
 * the declaration, the keys of a concept, duplicate ids, relations and maps.
 */

afterEach(() => cleanUp());

const ROOT = (block = '  profile: "0.1"\n  lang: en\n') =>
  `---\nokf_version: "0.3"\ntitle: Test\nx-okf-scp:\n${block}---\n\n# Test\n`;
const concept = (block: string, body = "", rest = "") =>
  `---\ntype: Thing\n${rest}x-okf-scp:\n${block}---\n\n${body}`;
const U = (n: number) => `urn:uuid:00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const read = (files: Record<string, string>) => readBundle(makeBundle(files), "bundle");
const scp = (b: ReturnType<typeof read>) =>
  b.findings.filter((f) => f.code.startsWith("scp-")).map((f) => `${f.code} ${f.file}`);
const conceptOf = (b: ReturnType<typeof read>, file: string) =>
  b.profile!.concepts.find((c) => c.file === file)!;

describe("URNs and languages", () => {
  it("takes a URN of RFC 8141 without r-, q- and f-component", () => {
    expect(isUrn(U(1))).toBe(true);
    expect(isUrn("urn:isbn:0451450523")).toBe(true);
    expect(isUrn("urn:example:a/b%2Fc")).toBe(true);
    expect(isUrn("urn:example:a?+r")).toBe(false);
    expect(isUrn("urn:example:a#f")).toBe(false);
    expect(isUrn("urn:-x:a")).toBe(false);
    expect(isUrn("pump-p101")).toBe(false);
    expect(isUrn(42)).toBe(false);
  });

  it("compares URNs as RFC 8141 does, and UUIDs without regard to case", () => {
    expect(urnKey("URN:Example:a%2fB")).toBe(urnKey("urn:example:a%2FB"));
    expect(urnKey("urn:example:A")).not.toBe(urnKey("urn:example:a"));
    expect(urnKey("urn:UUID:ABC-DEF")).toBe(urnKey("urn:uuid:abc-def"));
  });

  it("canonicalizes BCP 47 tags and refuses others", () => {
    expect(canonicalLang("de-at")).toBe("de-AT");
    expect(canonicalLang("en")).toBe("en");
    expect(canonicalLang("xx-??")).toBeNull();
    expect(canonicalLang(3)).toBeNull();
  });
});

describe("declaring the profile", () => {
  it("applies only to a bundle whose root declares it", () => {
    const b = read({
      "index.md": '---\nokf_version: "0.3"\ntitle: T\n---\n',
      "a.md": concept("  id: nope\n"),
    });
    expect(b.profile).toBeNull();
    expect(scp(b)).toEqual([]);
  });

  it("reads the version and the language of the bundle", () => {
    const b = read({ "index.md": ROOT(), "a.md": concept(`  id: ${U(1)}\n  revision: 2\n`) });
    expect(b.profile).toMatchObject({ version: "0.1", lang: "en" });
    expect(conceptOf(b, "a.md")).toEqual({
      file: "a.md",
      id: U(1),
      revision: 2,
      lang: "en",
      role: null,
      text: expect.stringMatching(/^[0-9a-f]{32}$/),
    });
    expect(scp(b)).toEqual([]);
  });

  it("says of a version without quotes that it is no string, not that it is unknown", () => {
    const b = read({ "index.md": ROOT("  profile: 0.1\n  lang: en\n") });
    expect(b.profile).toMatchObject({ lang: "en" });
    const found = b.findings.filter((f) => f.code === "scp-version-unknown");
    expect(found.map((f) => f.text)).toEqual([
      "x-okf-scp.profile is 0.1, which is no string; write the version in quotes. Version 0.1 is applied.",
    ]);
  });

  it("reports a block that is no mapping, an unknown version, key and language", () => {
    expect(scp(read({ "index.md": '---\nokf_version: "0.3"\nx-okf-scp: yes\n---\n' }))).toEqual(
      ["scp-not-mapping index.md"],
    );
    const b = read({
      "index.md": ROOT('  profile: "9"\n  lang: "xx-??"\n  colour: red\n  id: x\n'),
    });
    expect(b.profile?.lang).toBeNull();
    expect(scp(b).sort()).toEqual([
      "scp-id-outside index.md",
      "scp-key-unknown index.md",
      "scp-lang-invalid index.md",
      "scp-version-unknown index.md",
    ]);
  });

  it("never decides conformance with OKF", () => {
    const b = read({ "index.md": ROOT(), "a.md": concept("  id: no\n  revision: zero\n") });
    expect(scp(b).length).toBe(2);
    expect(conformance(b.findings).conformant).toBe(true);
  });
});

describe("the text of a concept", () => {
  const textOf = (page: string) =>
    conceptOf(read({ "index.md": ROOT(), "a.md": page }), "a.md").text;
  it("leaves out generated, the profile block and the order of the keys", () => {
    const one = textOf(
      `---\ntype: Thing\ntitle: A\ngenerated: { by: x, at: "2026-01-01T00:00:00Z" }\nx-okf-scp:\n  id: ${U(1)}\n---\n\nBody.\n`,
    );
    expect(textOf("---\ntitle: A\ntype: Thing\n---\n\nBody.\n")).toBe(one);
    expect(textOf("---\ntitle: B\ntype: Thing\n---\n\nBody.\n")).not.toBe(one);
    expect(textOf("---\ntitle: A\ntype: Thing\n---\n\nOther.\n")).not.toBe(one);
  });
});

describe("the keys of a concept", () => {
  it("keeps a concept without id, revision or language; it takes the bundle's language", () => {
    const b = read({ "index.md": ROOT(), "a.md": "---\ntype: Thing\n---\n" });
    expect(conceptOf(b, "a.md")).toEqual({
      file: "a.md",
      id: null,
      revision: null,
      lang: "en",
      role: null,
      text: expect.stringMatching(/^[0-9a-f]{32}$/),
    });
    expect(scp(b)).toEqual([]);
  });

  it("reports an id that is no URN, a revision below 1, a language and a role it does not know", () => {
    const b = read({
      "index.md": ROOT(),
      "a.md": concept(
        '  id: pump-p101\n  revision: 0\n  lang: "??"\n  role: index\n  size: 3\n',
      ),
      "b.md": concept(
        `  id: ${U(2)}\n  revision: "4"\n  lang: de-at\n  role: map\n`,
        "* [A](a.md)\n",
      ),
    });
    expect(conceptOf(b, "a.md")).toMatchObject({
      id: null,
      revision: null,
      lang: null,
      role: null,
    });
    expect(conceptOf(b, "b.md")).toMatchObject({
      id: U(2),
      revision: 4,
      lang: "de-AT",
      role: "map",
    });
    expect(scp(b).sort()).toEqual([
      "scp-id-invalid a.md",
      "scp-key-unknown a.md",
      "scp-lang-invalid a.md",
      "scp-revision-invalid a.md",
      "scp-role-unknown a.md",
    ]);
  });

  it("knows the roles skill and plugin, and a plugin names its skills with contains", () => {
    const b = read({
      "index.md": ROOT(),
      "plugin.md": concept(
        `  id: ${U(1)}\n  role: plugin\n  relations:\n    contains: [skill.md]\n`,
      ),
      "skill.md": concept(`  id: ${U(2)}\n  role: skill\n`, "Do this.\n"),
    });
    expect(conceptOf(b, "plugin.md").role).toBe("plugin");
    expect(conceptOf(b, "skill.md").role).toBe("skill");
    expect(scp(b)).toEqual([]);
    expect(b.profile!.relations).toContainEqual(
      expect.objectContaining({
        type: "contains",
        from: { file: "plugin.md" },
        to: { file: "skill.md" },
      }),
    );
  });

  it("reports an id on a page that is no concept", () => {
    const b = read({
      "index.md": ROOT(),
      "a.md": `---\ntitle: A\nx-okf-scp:\n  id: ${U(1)}\n---\n`,
    });
    expect(scp(b)).toEqual(["scp-id-outside a.md"]);
  });

  it("takes the same id in two languages as translations, in one language as an error", () => {
    const b = read({
      "index.md": ROOT(),
      "en.md": concept(`  id: ${U(1)}\n`),
      "de.md": concept(`  id: ${U(1)}\n  lang: de\n`),
      "x.md": concept(`  id: ${U(2)}\n`),
      "y.md": concept(`  id: "${U(2).toUpperCase().replace("URN:UUID", "urn:uuid")}"\n`),
    });
    expect(conceptOf(b, "en.md").id).toBe(U(1));
    expect(conceptOf(b, "de.md").id).toBe(U(1));
    expect(conceptOf(b, "x.md").id).toBeNull();
    expect(conceptOf(b, "y.md").id).toBeNull();
    expect(scp(b).sort()).toEqual(["scp-id-duplicate x.md", "scp-id-duplicate y.md"]);
  });
});

describe("relations", () => {
  it("keeps each relation once in the direction of the vocabulary", () => {
    const b = read({
      "index.md": ROOT(),
      "machine.md": concept(
        `  id: ${U(1)}\n  relations:\n    contains: [pump.md]\n    see-also: ${U(9)}\n`,
      ),
      "pump.md": concept(
        `  id: ${U(2)}\n  relations:\n    part-of: [machine.md]\n    see-also: [machine.md]\n`,
      ),
    });
    expect(b.profile!.relations).toEqual([
      {
        type: "contains",
        from: { file: "machine.md" },
        to: { file: "pump.md" },
        source: "machine.md",
      },
      {
        type: "see-also",
        from: { file: "machine.md" },
        to: { id: U(9) },
        source: "machine.md",
      },
      {
        type: "see-also",
        from: { file: "pump.md" },
        to: { file: "machine.md" },
        source: "pump.md",
      },
    ]);
    expect(scp(b)).toEqual([]);
  });

  it("reports a shape, a type and a target it cannot read", () => {
    const b = read({
      "index.md": ROOT(),
      "a.md": concept("  relations: [b.md]\n"),
      "b.md": concept(
        "  relations:\n    likes: [a.md]\n    requires: [3]\n    variant-of: [nowhere.md, ../out.md]\n",
      ),
    });
    expect(b.profile!.relations).toEqual([]);
    expect(scp(b).sort()).toEqual([
      "scp-relation-shape a.md",
      "scp-relation-shape b.md",
      "scp-relation-target b.md",
      "scp-relation-target b.md",
      "scp-relation-unknown b.md",
    ]);
  });

  it("counts superseded_by of OKF as supersedes and reports a conflict", () => {
    const b = read({
      "index.md": ROOT(),
      "old.md": concept("  revision: 1\n", "", "status: deprecated\nsuperseded_by: new.md\n"),
      "new.md": concept("  relations:\n    supersedes: [old.md]\n"),
      "other.md": concept("  relations:\n    supersedes: old.md\n"),
    });
    const supersedes = b.profile!.relations.filter((r) => r.type === "supersedes");
    expect(
      supersedes.map((r) => `${JSON.stringify(r.from)}>${JSON.stringify(r.to)}`).sort(),
    ).toEqual(['{"file":"new.md"}>{"file":"old.md"}', '{"file":"other.md"}>{"file":"old.md"}']);
    expect(scp(b)).toEqual(["scp-relation-superseded other.md"]);
  });

  it("reports a cycle of contains once, also through concept ids", () => {
    const b = read({
      "index.md": ROOT(),
      "a.md": concept(`  id: ${U(1)}\n  relations:\n    contains: [b.md]\n`),
      "b.md": concept(`  id: ${U(2)}\n  relations:\n    contains: [${U(3)}]\n`),
      "c.md": concept(`  id: ${U(3)}\n  relations:\n    contains: [${U(1)}]\n`),
      "d.md": concept("  relations:\n    supersedes: [d.md]\n"),
    });
    expect(scp(b).sort()).toEqual(["scp-relation-cycle a.md", "scp-relation-cycle d.md"]);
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
      "index.md": ROOT(),
      "map.md": concept("  role: map\n", body, ""),
      "safety/index.md": "# Safety\n",
      "safety/use.md": concept(""),
      "parts/p.md": concept(""),
    });
    expect(b.profile!.maps).toEqual([
      {
        file: "map.md",
        entries: [
          {
            title: "Safety",
            file: "safety/index.md",
            dir: null,
            description: "Before you start",
            line: 11,
            children: [
              {
                title: "Intended use",
                file: "safety/use.md",
                dir: null,
                description: null,
                line: 12,
                children: [],
              },
            ],
          },
          {
            title: "Parts",
            file: null,
            dir: "parts",
            description: null,
            line: 13,
            children: [],
          },
        ],
      },
    ]);
    expect(scp(b)).toEqual([]);
  });

  it("reports a map without list, an entry without link or target, and a cycle of maps", () => {
    const b = read({
      "index.md": ROOT(),
      "empty.md": concept("  role: map\n", "Nothing here.\n"),
      "m1.md": concept(
        "  role: map\n",
        "* plain text\n  * [Two](m2.md)\n* [Web](https://example.org)\n",
      ),
      "m2.md": concept("  role: map\n", "* [One](m1.md)\n"),
    });
    expect(b.profile!.maps.find((m) => m.file === "m1.md")!.entries.map((e) => e.file)).toEqual(
      ["m2.md"],
    );
    expect(scp(b).sort()).toEqual([
      "scp-map-cycle m1.md",
      "scp-map-empty empty.md",
      "scp-map-entry m1.md",
      "scp-map-entry m1.md",
    ]);
  });
});
