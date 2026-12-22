import { describe, expect, it } from "vitest";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { normalizeConcept } from "@okfmono/okf/metadata";
import { computeTrust } from "@okfmono/okf/trust";
import { de } from "../src/i18n/de";
import { en } from "../src/i18n/en";
import { connectPrompt } from "../src/lib/connect-guide";
import { installPrompt } from "../src/lib/install-guide";
import { GROUPS, TIERS, named } from "../src/lib/welcome";

/**
 * The demonstration at the top of the welcome page shows front matter and
 * the trust tier the viewer reads from it. The example must lead to the tier
 * it names, in both languages.
 */
describe("the trust demonstration of the welcome page", () => {
  for (const [lang, texts] of [
    ["en", en],
    ["de", de],
  ] as const) {
    for (const tier of TIERS) {
      it(`${lang}: the front matter of "${tier}" gives that tier`, () => {
        const yaml = `type: Procedure\ntitle: Descaling\n${texts.welcome.demo.tiers[tier].yaml}`;
        const fm = parseFrontMatter(`---\n${yaml}\n---\nText`);
        if (fm.state !== "ok") throw new Error(fm.state);
        const { meta, findings } = normalizeConcept(fm.data, {
          file: "descaling.md",
          files: {
            pages: new Set(["descaling.md"]),
            assets: new Set(),
            dirs: new Set([""]),
            legacy: false,
          },
          pageIdOf: (f) => `id:${f}`,
          legacy: false,
        });
        // An outdated review is the point of the unverified example.
        expect(findings.map((f) => f.code)).toEqual(
          tier === "unverified" ? ["verification-outdated"] : [],
        );
        expect(computeTrust(meta).tier).toBe(tier);
      });
    }
  }
});

/** The list of every feature says the same in both languages. */
describe("the list of features of the welcome page", () => {
  it("has the same groups with as many entries, each with a name and a text", () => {
    expect(Object.keys(en.welcome.groups).sort()).toEqual([...GROUPS].sort());
    for (const id of GROUPS) {
      const [a, b] = [en, de].map((texts) => named(texts.welcome.groups[id].items));
      expect(a.length, id).toBeGreaterThan(1);
      expect(b.length, id).toBe(a.length);
      for (const item of [...a, ...b]) {
        expect(item.name).toBeTruthy();
        expect(item.text).toBeTruthy();
      }
    }
  });

  it("puts the address into the sentence for a language model", () => {
    for (const texts of [en, de]) {
      const prompt = installPrompt(texts.welcome.install.prompt, "https://docs.example.org");
      expect(prompt).toContain("https://docs.example.org/install.md ");
      expect(prompt).not.toContain("{");
      const { connect } = texts.welcome;
      for (const sentence of [connect.prompt, connect.checkPrompt]) {
        const filled = connectPrompt(sentence, "https://docs.example.org");
        expect(filled).toContain("https://docs.example.org/connect.md ");
        expect(filled).not.toContain("{");
      }
    }
  });
});
