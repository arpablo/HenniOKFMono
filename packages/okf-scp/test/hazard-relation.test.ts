import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionSet } from "@okfmono/okf/extensions";
import { profileOf, scpReader } from "@okfmono/okf-scp/scp";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/** The relation `has-hazard` of the profile between a concept and a hazard. */

afterEach(() => cleanUp());

const ROOT = `---\nokf_version: "0.3"\ntitle: Test\n---\n\n# Test\n`;
const PROFILED = ROOT.replace("---\n\n", 'x-okf-scp:\n  profile: "0.2"\n---\n\n');
const hazard = (block: string, type = "OKF-Hazard") =>
  `---\ntype: ${type}\ntitle: Hot\n${block}---\n\nKeep away.\n`;

const read = (files: Record<string, string>, on?: string[]) =>
  readBundle(makeBundle(files), "bundle", {
    readers: [scpReader],
    ...(on ? { extensions: extensionSet(on) } : {}),
  });
const found = (b: ReturnType<typeof read>, start = "hazard-") =>
  b.findings.filter((f) => f.code.startsWith(start)).map((f) => `${f.code} ${f.file}`);

describe("the relation has-hazard", () => {
  const concept = (relations: string, type = "Thing") =>
    `---\ntype: ${type}\ntitle: T\nx-okf-scp:\n  id: urn:example:${Math.random().toString(36).slice(2)}\n${relations}---\n\nText.\n`;

  it("joins a concept and a hazard from either end", () => {
    const b = read({
      "index.md": PROFILED,
      "use.md": concept("  relations:\n    has-hazard: [hot.md]\n"),
      "clean.md": concept(""),
      "hot.md": hazard(
        "x-okf-hazard:\n  level: caution\nx-okf-scp:\n  id: urn:example:hot\n  relations:\n    hazard-of: [clean.md]\n",
      ),
    });
    expect(
      profileOf(b)
        ?.relations.map((r) => [r.type, r.from, r.to])
        .sort((x, y) => JSON.stringify(x).localeCompare(JSON.stringify(y))),
    ).toEqual([
      ["has-hazard", { file: "clean.md" }, { file: "hot.md" }],
      ["has-hazard", { file: "use.md" }, { file: "hot.md" }],
    ]);
    expect(found(b, "scp-")).toEqual([]);
  });

  it("reports a hazard that is a page of another type, at the page that names it", () => {
    const b = read({
      "index.md": PROFILED,
      "use.md": concept("  relations:\n    has-hazard: [clean.md, urn:example:elsewhere]\n"),
      "clean.md": concept(""),
    });
    expect(found(b, "scp-")).toEqual(["scp-hazard-target use.md"]);
    expect(b.findings.find((f) => f.code === "scp-hazard-target")?.text).toContain(
      "OKF-Hazard",
    );
  });
});
