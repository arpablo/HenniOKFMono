import { describe, expect, it } from "vitest";
import { TILE_STEPS, readTileStep } from "../src/lib/tile-size";

describe("the size of the tiles from its cookie", () => {
  it("is the full size without a cookie or with one that names no step", () => {
    for (const value of [undefined, "", "-1", "1.5", "12", "small"])
      expect(readTileStep(value)).toBe(0);
  });

  it("is the step the cookie names, at most the smallest size", () => {
    expect(readTileStep("2")).toBe(2);
    expect(readTileStep("9")).toBe(TILE_STEPS);
  });
});
