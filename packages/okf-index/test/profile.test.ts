import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bestPlace, conceptPlaces, pageRelations } from "@okfmono/okf-index/profile";
import { getBundle, openIndex, pageByFile } from "@okfmono/okf-index/read";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The OKF Structured Concept Profile in the index: the fields of bundle and
 * page, the places of a concept id across bundles, the relations of a page,
 * the entries of a map.
 */

const ROOT = (lang: string) =>
  `---\nokf_version: "0.3"\ntitle: T ${lang}\nx-okf-scp:\n  profile: "0.1"\n  lang: ${lang}\n---\n\n# T\n`;
const concept = (title: string, block: string, body = "") =>
  `---\ntype: Thing\ntitle: ${title}\nx-okf-scp:\n${block}---\n\n${body}`;

describe("a library with two profiled bundles", () => {
  let restore: () => void;
  beforeAll(() => {
    const alpha = makeBundle(
      {
        "index.md": ROOT("en") + "\n- [A](a.md)\n- [B](b.md)\n- [Map](map.md)\n",
        "a.md": concept(
          "A",
          "  id: urn:example:a\n  relations:\n    contains: [b.md]\n    see-also: [urn:example:x]\n",
        ),
        "b.md": concept("B", "  id: urn:example:b\n  revision: 2\n"),
        "map.md": concept(
          "Map",
          "  id: urn:example:map\n  role: map\n",
          "- [A](a.md) the first\n  - [B](b.md)\n",
        ),
        "plain.md": "---\ntype: Thing\ntitle: Plain\n---\n\nNo block.\n",
      },
      "alpha",
    );
    const beta = makeBundle(
      {
        "index.md": ROOT("de") + "\n- [A](a.md)\n- [X](x.md)\n",
        "a.md": concept(
          "A de",
          "  id: URN:example:a\n  relations:\n    part-of: [urn:example:b]\n",
        ),
        "x.md": concept("X", "  id: urn:example:x\n"),
      },
      "beta",
    );
    const dir = tempDir("profile");
    restore = setIndex(dir, { alpha, beta });
    const locations = [
      ["alpha", alpha],
      ["beta", beta],
    ].map(([name, root], rank) => ({
      name,
      directory: name,
      root,
      source: "",
      location: name,
      commit: null,
      rank,
    }));
    buildIndex(locations, path.join(dir, "index.sqlite"));
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("stores the declaration of a bundle and the fields of each concept", () => {
    expect(getBundle("alpha")).toMatchObject({ scpVersion: "0.1", scpLang: "en" });
    expect(pageByFile("alpha", "b.md")?.scp).toEqual({
      id: "urn:example:b",
      revision: 2,
      lang: "en",
      role: null,
    });
    expect(pageByFile("alpha", "map.md")?.scp?.role).toBe("map");
    expect(pageByFile("alpha", "plain.md")?.scp).toMatchObject({ id: null, revision: 1 });
    expect(pageByFile("beta", "a.md")?.scp).toMatchObject({ id: "URN:example:a", lang: "de" });
  });

  it("finds every place of an id by its key, the highest revision first", () => {
    const places = conceptPlaces("urn:EXAMPLE:a");
    expect(places.map((p) => `${p.bundle}/${p.lang}`)).toEqual(["alpha/en", "beta/de"]);
    expect(conceptPlaces("not-a-urn")).toEqual([]);
    expect(conceptPlaces("urn:example:none")).toEqual([]);
    expect(bestPlace(places, { bundle: "beta" })?.bundle).toBe("beta");
    expect(bestPlace(places, { lang: "de" })?.bundle).toBe("beta");
    expect(bestPlace(places)?.bundle).toBe("alpha");
  });

  it("gives the relations of a page, also those another bundle states about its id", () => {
    const a = pageByFile("alpha", "a.md")!;
    const names = (slug: string, pageId: string) =>
      pageRelations(slug, pageId).map(
        (r) =>
          `${r.name} ${r.target.kind === "page" ? `${r.target.bundle}/${r.target.title}` : r.target.id}`,
      );
    expect(names("alpha", a.pageId)).toEqual([
      "contains alpha/B",
      "see-also beta/X",
      "part-of alpha/B",
    ]);
    const b = pageByFile("alpha", "b.md")!;
    expect(names("alpha", b.pageId)).toEqual(["contains alpha/A", "part-of alpha/A"]);
    const x = pageByFile("beta", "x.md")!;
    expect(names("beta", x.pageId)).toEqual(["see-also beta/A de"]);
  });

  it("keeps the entries of a map as a tree", () => {
    const map = pageByFile("alpha", "map.md")!;
    const rows = openIndex()!
      .prepare(
        "SELECT id, parent, depth, title, description FROM scp_map_entry WHERE bundle = ? AND map_page = ? ORDER BY id",
      )
      .all("alpha", map.pageId);
    expect(rows).toEqual([
      { id: 0, parent: null, depth: 0, title: "A", description: "the first" },
      { id: 1, parent: 0, depth: 1, title: "B", description: null },
    ]);
  });
});
