import { describe, expect, it } from "vitest";
import type { ConceptPlace } from "@okfmono/okf-index/profile";
import { conceptAddress } from "../src/lib/addresses";
import { conceptChoice } from "../src/lib/concept";

/** Where `/concept/<id>` leads among the pages that carry a concept id. */

const place = (bundle: string, revision: number, lang: string | null): ConceptPlace => ({
  bundle,
  bundleTitle: bundle,
  bundlePosition: 0,
  pageId: "p",
  route: "a",
  title: "A",
  id: "urn:example:a",
  revision,
  lang,
  type: "Thing",
});

const where = (c: ReturnType<typeof conceptChoice>) =>
  "go" in c ? `go ${c.go.bundle}` : `list ${c.list.length}${c.tied ? " tied" : ""}`;

describe("a concept address", () => {
  it("encodes the id and asks for the list with all", () => {
    expect(conceptAddress("urn:example:a/b")).toBe("/concept/urn%3Aexample%3Aa%2Fb");
    expect(conceptAddress("urn:example:a", true)).toBe("/concept/urn%3Aexample%3Aa?all=1");
  });

  it("leads to the single place of the highest revision", () => {
    expect(
      where(conceptChoice([place("x", 1, "en"), place("y", 2, "en")], { locale: "en" })),
    ).toBe("go y");
  });

  it("prefers the language of the reader, then the bundle asked for", () => {
    const places = [place("x", 3, "en"), place("y", 1, "de-AT"), place("z", 1, "de")];
    expect(where(conceptChoice(places, { locale: "en" }))).toBe("go x");
    expect(where(conceptChoice(places, { locale: "de" }))).toBe("list 3 tied");
    expect(where(conceptChoice(places, { locale: "de", bundle: "z" }))).toBe("go z");
    expect(where(conceptChoice(places, { locale: "fr" }))).toBe("go x");
  });

  it("lists every place when asked to", () => {
    expect(where(conceptChoice([place("x", 1, "en")], { locale: "en", all: true }))).toBe(
      "list 1",
    );
  });
});
