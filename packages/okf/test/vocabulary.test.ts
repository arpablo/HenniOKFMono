import { afterAll, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionSet } from "@okfmono/okf/extensions";
import { definedKind, readAliases, termKey } from "@okfmono/okf/vocabulary";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/** The definitions of types and tags: names, aliases and what is wrong with them. */

afterAll(cleanUp);

const typedef = (title: string, aliases: string) =>
  `---\ntype: OKF-Typedef\ntitle: ${title}\nx-okf-aliases: ${aliases}\n---\n`;

describe("a definition", () => {
  it("is known by its type alone, without regard to case", () => {
    expect(definedKind("OKF-Typedef")).toBe("type");
    expect(definedKind(" okf-tagdef ")).toBe("tag");
    expect(definedKind("Typedef")).toBeNull();
    expect(definedKind(undefined)).toBeNull();
  });

  it("reads its aliases once each, without its own name", () => {
    expect(readAliases(["Playbook", " run  book ", "PLAYBOOK", "", 7, null], "7")).toEqual([
      "Playbook",
      "run book",
    ]);
    expect(readAliases("Playbook", "Procedure")).toEqual(["Playbook"]);
    expect(readAliases({ a: 1 }, "Procedure")).toEqual([]);
    expect(termKey("  Run   Book ")).toBe("run book");
  });
});

describe("the findings", () => {
  const root = makeBundle({
    "index.md": '---\nokf_version: "0.3"\ntitle: V\n---\n',
    "a.md": typedef("Procedure", "[Playbook]"),
    "b.md": typedef("Playbook", "[Runbook, { x: 1 }]"),
    "c.md": typedef("Guide", "[Manual]"),
    // A tag may have the name of a type.
    "d.md": "---\ntype: OKF-Tagdef\ntitle: guide\n---\n",
  });
  const found = (on?: string[]) =>
    readBundle(root, "v", on ? { extensions: extensionSet(on) } : {})
      .findings.filter((f) => f.code.startsWith("vocabulary-"))
      .map((f) => `${f.code} ${f.file}`)
      .sort();

  it("name a term that is claimed twice and a list that is none", () => {
    expect(found()).toEqual(["vocabulary-aliases b.md", "vocabulary-duplicate a.md"]);
  });

  it("are silent while the extension is off", () => {
    expect(found(["maps"])).toEqual([]);
  });
});
