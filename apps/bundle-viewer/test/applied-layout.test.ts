import { describe, expect, it } from "vitest";
import { picturesOf } from "../src/lib/applied-layout";

/** The pictures of a place as the pages get them. */

describe("the pictures of a place", () => {
  it("take a missing one from the standard and leave an empty place empty", () => {
    const head = picturesOf("folder-head", "en");
    expect(head.okf).toBeNull();
    expect(head.playful).not.toBeNull();
    const tile = picturesOf("folder-tile", "en");
    expect(tile.okf).not.toBeNull();
    expect(tile.playful).toEqual(tile.okf);
  });

  it("leave out a picture of the standard where only an own one is wanted", () => {
    const own = picturesOf("library-head", "en", true);
    expect(own.okf).toBeNull();
    expect(own.hippo).not.toBeNull();
  });

  it("describe themselves in the language of the reader", () => {
    expect(picturesOf("welcome-end", "en").hippo?.alt).toContain("hippo");
    expect(picturesOf("welcome-end", "de").hippo?.alt).toContain("Nilpferd");
    expect(picturesOf("sign-in", "de").okf?.alt).toBe("");
  });
});
