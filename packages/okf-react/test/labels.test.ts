import { describe, expect, it } from "vitest";
import { FINDING_CODES } from "@okfmono/okf/findings";
import { okfDe } from "@okfmono/okf-react/labels-de";
import { okfEn } from "@okfmono/okf-react/labels-en";

/** The paths of every text of a set of labels, with the placeholders of each. */
function texts(o: unknown, prefix = ""): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (typeof o === "string") {
    out.set(prefix, [...o.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort());
    return out;
  }
  for (const [k, v] of Object.entries(o as Record<string, unknown>))
    for (const [p, ph] of texts(v, prefix ? `${prefix}.${k}` : k)) out.set(p, ph);
  return out;
}

describe("the labels of the OKF components", () => {
  it("have the same keys and placeholders in English and German, none empty", () => {
    const en = texts(okfEn);
    const de = texts(okfDe);
    expect([...de.keys()].sort()).toEqual([...en.keys()].sort());
    for (const [key, ph] of en) {
      expect(de.get(key), key).toEqual(ph);
      expect(key.length).toBeGreaterThan(0);
    }
    for (const t of [okfEn, okfDe]) {
      for (const [key] of texts(t)) {
        const value = key
          .split(".")
          .reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], t);
        expect((value as string).trim(), key).not.toBe("");
      }
    }
  });

  it("name every finding code in both languages", () => {
    const codes = Object.keys(FINDING_CODES).sort();
    expect(Object.keys(okfEn.findings.codes).sort()).toEqual(codes);
    expect(Object.keys(okfDe.findings.codes).sort()).toEqual(codes);
  });
});
