import { describe, expect, it } from "vitest";
import { buildInfo } from "../src/version";

describe("the build", () => {
  it("takes a commit and a time only when they can be one", () => {
    expect(buildInfo("0.1.0", {})).toEqual({
      version: "0.1.0",
      commit: null,
      dirty: false,
      builtAt: null,
    });
    expect(
      buildInfo("0.1.0", { OKF_COMMIT: "abc1234+dirty", OKF_BUILT_AT: "2026-12-07T10:00:00Z" }),
    ).toEqual({
      version: "0.1.0",
      commit: "abc1234",
      dirty: true,
      builtAt: "2026-12-07T10:00:00.000Z",
    });
    expect(buildInfo("1", { OKF_COMMIT: "not a commit", OKF_BUILT_AT: "soon" })).toMatchObject({
      commit: null,
      dirty: false,
      builtAt: null,
    });
  });
});
