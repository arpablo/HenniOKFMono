import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleHazards, hazardConcepts, pageHazards } from "@okfmono/okf-index/hazards";
import { pageByFile } from "@okfmono/okf-index/read";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * Hazards in the index: the hazards of a bundle, those a page has through
 * the relation `has-hazard` or a link in its body, and the pages a hazard
 * belongs to, also across bundles.
 */

const root = (profile: boolean) =>
  `---\nokf_version: "0.3"\ntitle: T\n${profile ? 'x-okf-scp:\n  profile: "0.2"\n  lang: en\n' : ""}---\n\n# T\n`;
const page = (title: string, extra = "", body = "Text.", type = "Thing") =>
  `---\ntype: ${type}\ntitle: ${title}\n${extra}---\n\n${body}\n`;
const hazard = (title: string, level: string, extra = "") =>
  page(
    title,
    `description: About ${title}.\nx-okf-hazard:\n  level: ${level}\n${extra}`,
    "Keep away.",
    "OKF-Hazard",
  );

let restore: () => void;
beforeAll(() => {
  const manual = makeBundle(
    {
      "index.md": root(true),
      "use.md": page(
        "Use",
        "x-okf-scp:\n  id: urn:example:use\n  relations:\n    has-hazard: [hot.md, urn:example:shock]\n",
        "See also [Sharp](sharp.md) and [Hot](hot.md).",
      ),
      "clean.md": page("Clean", "x-okf-scp:\n  id: urn:example:clean\n"),
      "whole.md": page(
        "Whole",
        "x-okf-scp:\n  id: urn:example:whole\n  relations:\n    contains: [use.md]\n",
      ),
      "map.md": page("Map", "", "- [Hot](hot.md)\n- [Use](use.md)", "OKF-Map"),
      "hot.md": hazard(
        "Hot",
        "caution",
        "x-okf-scp:\n  id: urn:example:hot\n  relations:\n    hazard-of: [clean.md]\n",
      ),
      "sharp.md": hazard("Sharp", "notice"),
      "unused.md": hazard("Unused", "warning", "x-okf-scp:\n  id: urn:example:unused\n"),
    },
    "manual",
  );
  const shared = makeBundle(
    {
      "index.md": root(true),
      "shock.md": hazard("Shock", "danger", "x-okf-scp:\n  id: urn:example:shock\n"),
    },
    "shared",
  );
  const plain = makeBundle(
    {
      "index.md": root(false),
      "use.md": page("Use", "", "Mind [Hot](hot.md)."),
      "hot.md": hazard("Hot", "warning"),
    },
    "plain",
  );
  const dir = tempDir("hazards");
  restore = setIndex(dir, { manual, shared, plain });
  buildIndex(
    [manual, shared, plain].map((r, i) => ({
      name: ["manual", "shared", "plain"][i],
      directory: ["manual", "shared", "plain"][i],
      root: r,
      source: "",
      location: ["manual", "shared", "plain"][i],
      commit: null,
      rank: 0,
    })),
    `${dir}/index.sqlite`,
  );
});
afterAll(() => {
  restore();
  cleanUp();
});

const id = (bundle: string, file: string) => pageByFile(bundle, file)!.pageId;
const titles = (rows: { bundle: string; title: string }[]) =>
  rows.map((r) => `${r.bundle}/${r.title}`);

describe("the hazards of a bundle", () => {
  it("are its pages of the type OKF-Hazard, the gravest first", () => {
    expect(bundleHazards("manual").map((h) => [h.title, h.level])).toEqual([
      ["Unused", "warning"],
      ["Hot", "caution"],
      ["Sharp", "notice"],
    ]);
    expect(bundleHazards("manual")[1]).toMatchObject({
      route: "hot",
      description: "About Hot.",
      sign: null,
      standard: null,
    });
    expect(pageByFile("manual", "hot.md")?.hazard).toEqual({
      level: "caution",
      sign: null,
      symbol: null,
      standard: null,
    });
    expect(pageByFile("manual", "use.md")?.hazard).toBeNull();
  });
});

describe("the hazards of a page", () => {
  it("come from the relation, also from another bundle, and from links of the body", () => {
    expect(titles(pageHazards("manual", id("manual", "use.md")))).toEqual([
      "shared/Shock",
      "manual/Hot",
      "manual/Sharp",
    ]);
    // The hazard names the page from its own end.
    expect(titles(pageHazards("manual", id("manual", "clean.md")))).toEqual(["manual/Hot"]);
  });

  it("are not inherited, and a hazard or a map has none", () => {
    expect(pageHazards("manual", id("manual", "whole.md"))).toEqual([]);
    expect(pageHazards("manual", id("manual", "hot.md"))).toEqual([]);
    expect(pageHazards("manual", id("manual", "map.md"))).toEqual([]);
  });

  it("need no profile: a link in the body is enough", () => {
    expect(titles(pageHazards("plain", id("plain", "use.md")))).toEqual(["plain/Hot"]);
    expect(titles(hazardConcepts("plain", id("plain", "hot.md")))).toEqual(["plain/Use"]);
  });
});

describe("the pages of a hazard", () => {
  it("are those that name it and those it names, without maps", () => {
    expect(titles(hazardConcepts("manual", id("manual", "hot.md")))).toEqual([
      "manual/Clean",
      "manual/Use",
    ]);
    expect(titles(hazardConcepts("shared", id("shared", "shock.md")))).toEqual(["manual/Use"]);
    expect(hazardConcepts("manual", id("manual", "unused.md"))).toEqual([]);
    expect(hazardConcepts("manual", id("manual", "use.md"))).toEqual([]);
  });
});
