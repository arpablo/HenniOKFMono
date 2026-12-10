import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import {
  bestPlace,
  bundleMaps,
  conceptCopies,
  mapByRoute,
  mapTree,
  conceptPlaces,
  pageRelations,
} from "@okfmono/okf-index/profile";
import { pageAddressOf, pageIdentity } from "@okfmono/okf-index/identity";
import {
  type TreeNode,
  getBundle,
  getPage,
  openIndex,
  pageByFile,
} from "@okfmono/okf-index/read";
import { treeSequence, treeTrail } from "@okfmono/okf-index/view";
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

describe("the copies of the espresso machine in examples/", () => {
  it("read the same where they share an id, with no finding across bundles", () => {
    const examples = fileURLToPath(new URL("../../../examples", import.meta.url));
    const dir = tempDir("profile-examples");
    const locations = ["fina-s1-scp", "fina-s2-scp"].map((name, rank) => ({
      name,
      directory: name,
      root: path.join(examples, name),
      source: "",
      location: name,
      commit: null,
      rank,
    }));
    const { findings } = buildIndex(locations, path.join(dir, "index.sqlite"));
    expect(findings.filter((f) => f.code.startsWith("scp-"))).toEqual([]);
    cleanUp();
  });
});

describe("copies and translations across bundles", () => {
  const page = (title: string, block: string, body = "Text.\n") => concept(title, block, body);
  const build = (
    bundles: Record<string, Record<string, string>>,
    dir: string,
    previous?: string,
  ) => {
    const roots = Object.fromEntries(
      Object.entries(bundles).map(([name, files]) => [name, makeBundle(files, name)]),
    );
    const restore = setIndex(dir, roots);
    const locations = Object.keys(bundles).map((name, rank) => ({
      name,
      directory: name,
      root: roots[name],
      source: "",
      location: name,
      commit: null,
      rank,
    }));
    const target = path.join(dir, "index.sqlite");
    const { findings } = buildIndex(locations, target, [], null, previous ?? null);
    return {
      restore,
      target,
      scp: findings
        .filter((f) => f.code.startsWith("scp-"))
        .map((f) => `${f.code} ${f.bundle}/${f.file}`)
        .sort(),
    };
  };
  afterAll(() => cleanUp());

  it("reports copies that differ, translations behind, and finds them for a page", () => {
    const dir = tempDir("profile-copies");
    const { restore, scp } = build(
      {
        one: {
          "index.md": ROOT("en"),
          "a.md": page("A", "  id: urn:example:a\n  revision: 2\n"),
          "b.md": page("B", "  id: urn:example:b\n"),
          "a-de.md": page("A de", "  id: urn:example:a\n  revision: 1\n  lang: de\n"),
        },
        two: {
          "index.md": ROOT("en"),
          "a.md": page("A", "  id: urn:example:a\n  revision: 2\n"),
          "b.md": page("B", "  id: urn:example:b\n", "Another text.\n"),
          "a-fr.md": page("A fr", "  id: urn:example:a\n  revision: 2\n  lang: fr\n"),
        },
      },
      dir,
    );
    expect(scp).toEqual([
      "scp-revision-diverged one/b.md",
      "scp-revision-diverged two/b.md",
      "scp-translation-outdated one/a-de.md",
    ]);
    const a = pageByFile("one", "a.md")!;
    const copies = conceptCopies("one", a.pageId);
    expect(copies.copies.map((p) => `${p.bundle}/${p.route}`)).toEqual(["two/a"]);
    expect(copies.translations.map((p) => `${p.lang} ${p.bundle}/${p.route}`)).toEqual([
      "de one/a-de",
      "fr two/a-fr",
    ]);
    expect(copies.newer).toBeNull();
    const de = pageByFile("one", "a-de.md")!;
    expect(conceptCopies("one", de.pageId).newer).toMatchObject({ bundle: "one", lang: "en" });
    // A concept is named by its id and language, and found again by it.
    expect(pageIdentity("one", "a-de")).toEqual({
      bundle: "dir:one",
      page: "id:urn:example:a#de",
    });
    expect(pageAddressOf({ bundle: "dir:one", page: "id:urn:example:a#de" })).toEqual({
      bundle: "one",
      route: "a-de",
    });
    expect(pageIdentity("one", "index")?.page).toMatch(/^route:/);
    restore();
  });

  it("remembers the revisions from index to index and reports one that went down", () => {
    const files = (revision: number) => ({
      "index.md": ROOT("en"),
      "a.md": page("A", `  id: urn:example:a\n  revision: ${revision}\n`),
    });
    const first = build({ one: files(3) }, tempDir("profile-seen-1"));
    first.restore();
    const second = build({ one: files(2) }, tempDir("profile-seen-2"), first.target);
    second.restore();
    expect(second.scp).toEqual(["scp-revision-decreased one/a.md"]);
    // Still reported from the index after, until the revision rises again.
    const third = build({ one: files(2) }, tempDir("profile-seen-3"), second.target);
    third.restore();
    expect(third.scp).toEqual(["scp-revision-decreased one/a.md"]);
    const fourth = build({ one: files(3) }, tempDir("profile-seen-4"), third.target);
    fourth.restore();
    expect(fourth.scp).toEqual([]);
  });
});

describe("maps as navigation", () => {
  it("lists the maps of a bundle and gives the structure of one, with a linked map taken in once", () => {
    const dir = tempDir("profile-maps");
    const root = makeBundle(
      {
        "index.md": ROOT("en") + "\n- [Main](main.md)\n- [Part](part.md)\n",
        "a.md": concept("A", "  id: urn:example:a\n"),
        "b.md": concept("B", "  id: urn:example:b\n"),
        "main.md": concept(
          "Main",
          "  id: urn:example:main\n  role: map\n",
          "- [Start](a.md)\n- [The part](part.md)\n",
        ),
        "part.md": concept(
          "Part",
          "  id: urn:example:part\n  role: map\n",
          "- [B](b.md)\n- [Back](main.md)\n",
        ),
      },
      "maps",
    );
    const restore = setIndex(dir, { maps: root });
    buildIndex(
      [
        {
          name: "maps",
          directory: "maps",
          root,
          source: "",
          location: "maps",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
    expect(bundleMaps("maps").map((m) => m.route)).toEqual(["main", "part"]);
    expect(mapByRoute("maps", "main")?.title).toBe("Main");
    expect(mapByRoute("maps", "a")).toBeNull();
    const main = pageByFile("maps", "main.md")!;
    const titles = (nodes: TreeNode[]): unknown[] =>
      nodes.map((n) => (n.children.length ? [n.title, titles(n.children)] : n.title));
    // The part lends its structure; its link back to the main map is not followed.
    expect(titles(mapTree("maps", main.pageId))).toEqual([
      "Start",
      ["The part", ["B", "Back"]],
    ]);
    const order = treeSequence(mapTree("maps", main.pageId));
    expect(order.map((id) => getPage("maps", id)?.route)).toEqual(["a", "part", "b", "main"]);
    expect(
      treeTrail(mapTree("maps", main.pageId), pageByFile("maps", "b.md")!.pageId).map(
        (n) => n.title,
      ),
    ).toEqual(["The part", "B"]);
    restore();
    cleanUp();
  });
});
