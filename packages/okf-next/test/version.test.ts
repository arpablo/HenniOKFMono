import { describe, expect, it } from "vitest";
import { buildInfo } from "../src/version";

describe("the build", () => {
  it("takes a commit and a time only when they can be one", () => {
    expect(buildInfo({})).toEqual({
      version: null,
      commitsSince: 0,
      commit: null,
      dirty: false,
      builtAt: null,
    });
    expect(
      buildInfo({ OKF_COMMIT: "abc1234+dirty", OKF_BUILT_AT: "2026-12-07T10:00:00Z" }),
    ).toMatchObject({
      commit: "abc1234",
      dirty: true,
      builtAt: "2026-12-07T10:00:00.000Z",
    });
    expect(buildInfo({ OKF_COMMIT: "not a commit", OKF_BUILT_AT: "soon" })).toMatchObject({
      commit: null,
      dirty: false,
      builtAt: null,
    });
  });

  it.each([
    ["0.2.0", "0.2.0", 0],
    ["v0.2.0", "0.2.0", 0],
    ["v0.2.0-5-g1c75490", "0.2.0", 5],
    ["0.3.0-rc.1", "0.3.0-rc.1", 0],
    ["v0.3.0-rc.1-12-g1c75490", "0.3.0-rc.1", 12],
    ["main", null, 0],
    ["", null, 0],
  ])("reads the version %j", (described, version, commitsSince) => {
    expect(buildInfo({ OKF_VERSION: described })).toMatchObject({ version, commitsSince });
  });
});
