import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionType } from "@okfmono/okf/extension-types";
import { extensionSet } from "@okfmono/okf/extensions";
import { hazardLevel, hazardRank, readWarningBlock } from "@okfmono/okf/hazards";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/**
 * Hazards: a concept of the type `OKF-Hazard` with its block `x-okf-hazard`,
 * and the safety message written into a text. The relation `has-hazard` of
 * the profile is tested with `@okfmono/okf-scp`.
 */

afterEach(() => cleanUp());

const ROOT = `---\nokf_version: "0.3"\ntitle: Test\n---\n\n# Test\n`;
const hazard = (block: string, type = "OKF-Hazard") =>
  `---\ntype: ${type}\ntitle: Hot\n${block}---\n\nKeep away.\n`;

const read = (files: Record<string, string>, on?: string[]) =>
  readBundle(makeBundle(files), "bundle", on ? { extensions: extensionSet(on) } : {});
const found = (b: ReturnType<typeof read>, start = "hazard-") =>
  b.findings.filter((f) => f.code.startsWith(start)).map((f) => `${f.code} ${f.file}`);

describe("the levels", () => {
  it("are four, read without regard to case, the gravest first", () => {
    expect(extensionType("okf-hazard")).toBe("hazard");
    expect(hazardLevel(" Danger ")).toBe("danger");
    expect(hazardLevel("environment")).toBeNull();
    expect(hazardLevel(3)).toBeNull();
    expect(
      ["notice", "danger", null, "caution", "warning"].map((l) => hazardRank(l as never)),
    ).toEqual([3, 0, 4, 2, 1]);
  });
});

describe("hazards", () => {
  it("reads the level, the images and the standard, without a profile", () => {
    const b = read({
      "index.md": ROOT,
      "images/sign.svg": "<svg/>",
      "safety/hot.md": hazard(
        "x-okf-hazard:\n  level: WARNING\n  sign: ../images/sign.svg\n  symbol: /images/sign.svg\n  standard: iso_7010\n",
      ),
      "plain.md": hazard("x-okf-hazard:\n  level: danger\n", "Thing"),
    });
    expect(b.hazards).toEqual([
      {
        file: "safety/hot.md",
        level: "warning",
        sign: "images/sign.svg",
        symbol: "images/sign.svg",
        standard: "iso_7010",
      },
    ]);
    expect(found(b)).toEqual([]);
    // The key of the block is an extension key like any other.
    expect(b.findings.map((f) => f.code)).toEqual([]);
  });

  it("keeps a hazard it cannot read fully and reports what is wrong", () => {
    const b = read({
      "index.md": ROOT,
      "none.md": hazard(""),
      "empty.md": hazard("x-okf-hazard:\n  standard: iso_7010\n"),
      "odd.md": hazard("x-okf-hazard:\n  level: environment\n  colour: green\n"),
      "word.md": hazard("x-okf-hazard: danger\n"),
      "image.md": hazard("x-okf-hazard:\n  level: notice\n  symbol: nothing.svg\n  sign: 7\n"),
    });
    expect(b.hazards.map((h) => [h.file, h.level, h.symbol])).toEqual([
      ["empty.md", null, null],
      ["image.md", "notice", null],
      ["none.md", null, null],
      ["odd.md", null, null],
      ["word.md", null, null],
    ]);
    expect(found(b).sort()).toEqual([
      "hazard-block odd.md",
      "hazard-block word.md",
      "hazard-image image.md",
      "hazard-image image.md",
      "hazard-level empty.md",
      "hazard-level none.md",
      "hazard-level odd.md",
      "hazard-level word.md",
    ]);
  });

  it("reads none while the extension is off", () => {
    const b = read({ "index.md": ROOT, "none.md": hazard("") }, ["maps", "skills", "scp"]);
    expect(b.hazards).toEqual([]);
    expect(found(b)).toEqual([]);
  });
});

describe("a safety message in the text", () => {
  it("has fields up to the first empty line, then the message", () => {
    expect(
      readWarningBlock(
        "level: caution\nsignal: CAUTION\ntitle: Hot surface\nsign: ../a.svg\n\nKeep away.\n\n- Wait.",
      ),
    ).toEqual({
      level: "caution",
      environment: false,
      signal: "CAUTION",
      title: "Hot surface",
      sign: "../a.svg",
      symbol: null,
      standard: null,
      body: "Keep away.\n\n- Wait.",
    });
  });

  it("is all message when it begins with no field", () => {
    const text = "Keep away: it is hot.\nlevel: danger";
    expect(readWarningBlock(text)).toMatchObject({ level: null, title: null, body: text });
    expect(
      readWarningBlock("level: environment\nsignal: ENVIRONMENT\n\nRecycle."),
    ).toMatchObject({
      level: null,
      signal: "ENVIRONMENT",
      body: "Recycle.",
    });
  });
});
