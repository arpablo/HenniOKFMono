import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { extensionSet } from "@okfmono/okf/extensions";
import { buildIndex } from "@okfmono/okf-index/build";
import { closeIndex } from "@okfmono/okf-index/read";
import { configureScope } from "@okfmono/okf-index/scope";
import { countHits, search } from "@okfmono/okf-index/search";
import { pagesWithTag, tagCloud } from "@okfmono/okf-index/tags";
import { conceptsOfType, typeCounts } from "@okfmono/okf-index/type-pages";
import {
  configureVocabulary,
  vocabulary,
  vocabularyReport,
} from "@okfmono/okf-index/vocabulary";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/** The shared vocabulary, the definitions of single bundles, and who they count for. */

const page = (type: string, title: string, more = "", body = "") =>
  `---\ntype: ${type}\ntitle: ${title}\n${more}---\n${body}`;
const root = (title: string) => `---\nokf_version: "0.3"\ntitle: ${title}\n---\n`;

const BUNDLES = {
  words: {
    "index.md": root("Words"),
    "procedure.md": page(
      "OKF-Typedef",
      "Procedure",
      "description: Steps to a result.\nx-okf-aliases: [Playbook, Runbook]\n",
      "More about it.",
    ),
    "descaling.md": page(
      "OKF-Tagdef",
      "Descaling",
      "description: Removing lime.\nx-okf-aliases: [Entkalken]\n",
    ),
  },
  one: {
    "index.md": root("One"),
    "a.md": page("Procedure", "Alpha", "tags: [descaling]\n"),
    "b.md": page("Playbook", "Beta", "tags: [Entkalken, descaling]\n"),
    "c.md": page("Sheet", "Gamma"),
    "sheet.md": page("OKF-Typedef", "Card", "x-okf-aliases: [Sheet]\n"),
    "own.md": page(
      "OKF-Typedef",
      "Runbook",
      "description: Something else.\nx-okf-aliases: [Checklist]\n",
    ),
  },
  two: {
    "index.md": root("Two"),
    "d.md": page("Playbook", "Delta", "tags: [entkalken]\n"),
    "e.md": page("Sheet", "Epsilon"),
    "card.md": page("OKF-Typedef", "Card", "description: A card of Two.\n"),
  },
};

let restore: () => void;
let dir: string;
const roots: Record<string, string> = {};
const build = (on?: string[]) =>
  buildIndex(
    Object.keys(BUNDLES).map((name) => ({
      name,
      directory: name,
      root: roots[name],
      source: "",
      location: name,
      commit: null,
      rank: 0,
    })),
    path.join(dir, "index.sqlite"),
    [],
    null,
    null,
    on ? { extensions: extensionSet(on) } : {},
  );
const share = (shared: string | null, exempt: string[] = []) =>
  configureVocabulary(() => ({
    shared: (b) => b.directory === shared,
    exempt: (b) => exempt.includes(b.directory),
  }));
const titles = (list: { title: string }[] | null) => list?.map((p) => p.title);

beforeAll(() => {
  dir = tempDir("vocabulary");
  for (const [name, files] of Object.entries(BUNDLES)) roots[name] = makeBundle(files, name);
  restore = setIndex(dir, roots);
  build();
});
afterEach(() => {
  configureVocabulary(null);
  configureScope(null);
});
afterAll(() => {
  restore();
  cleanUp();
});

describe("without a shared vocabulary", () => {
  it("a definition counts for its own bundle only", () => {
    expect(titles(conceptsOfType("Card"))).toEqual(["Gamma"]);
    expect(titles(conceptsOfType("Sheet"))).toEqual(["Epsilon"]);
    expect(titles(conceptsOfType("Sheet", { bundle: "one" }))).toEqual(["Gamma"]);
    expect(titles(conceptsOfType("Playbook"))).toEqual(["Beta", "Delta"]);
  });
});

describe("the shared vocabulary", () => {
  it("takes the aliases of every bundle together", () => {
    share("words");
    for (const name of ["Procedure", "Playbook", "runbook"]) {
      expect(titles(conceptsOfType(name)), name).toEqual(["Alpha", "Beta", "Delta"]);
    }
    const type = typeCounts()!.find((t) => t.type === "Procedure");
    expect(type).toMatchObject({ count: 3, definition: { description: "Steps to a result." } });
    expect(typeCounts()!.some((t) => t.type === "Playbook")).toBe(false);
    // A page with both spellings of a tag counts once.
    expect(titles(pagesWithTag("Entkalken"))).toEqual(["Alpha", "Beta", "Delta"]);
    expect(tagCloud()!.map((t) => [t.tag, t.count])).toEqual([["descaling", 3]]);
  });

  it("wins over the definition of a bundle, whose own aliases still lead there", () => {
    share("words");
    const v = vocabulary();
    expect(v.definitionOf("type", "Runbook", "one")?.bundle).toBe("words");
    expect(v.nameOf("type", "Checklist", "one")).toBe("Procedure");
    expect(v.nameOf("type", "Checklist", "two")).toBe("Checklist");
    expect(v.explain("type", "Procedure").map((d) => d.bundle)).toEqual(["words"]);
    expect(v.explain("type", "Card").map((d) => d.bundle)).toEqual(["one", "two"]);
    expect(v.single("type", "Card")).toBeNull();
  });

  it("leaves out an exempt bundle, whose word keeps its own meaning", () => {
    share("words", ["two"]);
    expect(titles(conceptsOfType("Procedure"))).toEqual(["Alpha", "Beta"]);
    expect(titles(conceptsOfType("Playbook"))).toEqual(["Delta"]);
    expect(titles(conceptsOfType("Playbook", { bundle: "one" }))).toEqual(["Alpha", "Beta"]);
    const own = typeCounts()!.find((t) => t.type === "Playbook");
    expect(own).toEqual({ type: "Playbook", count: 1 });
    expect(vocabulary().explain("type", "Playbook")).toEqual([]);
    expect(titles(search("descaling")!.hits)?.sort()).toEqual(["Alpha", "Beta", "Descaling"]);
  });

  it("counts for nothing where the reader does not see its bundle", () => {
    share("words");
    configureScope(() => (b) => b.slug !== "words");
    expect(titles(conceptsOfType("Playbook"))).toEqual(["Beta", "Delta"]);
    expect(tagCloud()!.every((t) => !t.definition)).toBe(true);
    expect(vocabulary().definitions.some((d) => d.bundle === "words")).toBe(false);
    expect(titles(search("entkalken")!.hits)?.sort()).toEqual(["Beta", "Delta"]);
  });

  it("is gone while the extension is off", () => {
    closeIndex();
    build(["maps"]);
    share("words");
    expect(titles(conceptsOfType("Playbook"))).toEqual(["Beta", "Delta"]);
    expect(vocabulary().definitions).toEqual([]);
    closeIndex();
    build();
  });
});

describe("the search", () => {
  it("filters by the name and by an alias, and counts the type once", () => {
    share("words");
    for (const type of ["Procedure", "Playbook"]) {
      expect(search("alpha", { type })!.total, type).toBe(1);
      expect(search("delta", { type })!.total, type).toBe(1);
    }
    expect(search("delta")!.facets.type.map((f) => f.value)).toEqual(["Procedure"]);
    expect(search("delta", { tags: ["descaling"] })!.total).toBe(1);
  });

  it("finds a page by another name of its tag, and corrects no such name", () => {
    share("words");
    const result = search("entkalken", {}, undefined, 0, new Date(), { correct: true })!;
    expect(titles(result.hits)?.sort()).toEqual(["Alpha", "Beta", "Delta"]);
    expect(result.corrected).toEqual([]);
    expect(countHits("entkalken")).toBe(3);
    expect(titles(search("alpha entkalken")!.hits)).toEqual(["Alpha"]);
  });
});

describe("the report", () => {
  it("names what the shared vocabulary overrules, what several define and what nobody does", () => {
    share("words");
    const r = vocabularyReport();
    expect(r.overruled).toMatchObject([
      {
        own: { name: "Runbook" },
        by: { name: "Procedure" },
        description: true,
        aliases: ["Checklist"],
      },
    ]);
    expect(r.several.map((l) => l.map((d) => d.bundle))).toEqual([["one", "two"]]);
    expect(r.undefined).toEqual([{ kind: "type", name: "Sheet", count: 1, bundles: ["two"] }]);
    expect(r.counts).toEqual({ type: { defined: 2, total: 3 }, tag: { defined: 1, total: 1 } });
  });
});
