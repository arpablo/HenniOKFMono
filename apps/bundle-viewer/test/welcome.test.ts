import { describe, expect, it } from "vitest";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { normalizeConcept } from "@okfmono/okf/metadata";
import { computeTrust } from "@okfmono/okf/trust";
import { de } from "../src/i18n/de";
import { en } from "../src/i18n/en";
import { TIERS } from "../src/lib/welcome";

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
