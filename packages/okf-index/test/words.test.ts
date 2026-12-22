import { describe, expect, it } from "vitest";
import { fold, slips } from "@okfmono/okf-index/words";

/** How far two words lie apart; which word is taken is tested with the search. */
describe("the slips between two words", () => {
  it("counts a letter too many, missing or wrong, and two swapped, as one each", () => {
    expect(slips("lamp", "lamp", 1)).toBe(0);
    expect(slips("lammp", "lamp", 1)).toBe(1);
    expect(slips("lmp", "lamp", 1)).toBe(1);
    expect(slips("lomp", "lamp", 1)).toBe(1);
    expect(slips("lapm", "lamp", 1)).toBe(1);
    expect(slips("desclaign", "descaling", 2)).toBe(2);
  });

  it("gives up beyond the most slips allowed", () => {
    expect(slips("lamp", "shade", 2)).toBe(Infinity);
    expect(slips("la", "lamp", 1)).toBe(Infinity);
    expect(slips("desclaign", "descaling", 1)).toBe(Infinity);
  });

  it("folds case, marks and ß", () => {
    expect(fold("Größe")).toBe("grosse");
    expect(fold("CAFÉ")).toBe("cafe");
  });
});
