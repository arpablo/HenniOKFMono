import { describe, expect, it } from "vitest";
import { extraOrigins, limitsFromEnv } from "../src/instance";

/** The trusted origins and the request limits from the environment. */

describe("the environment of trusted origins and limits", () => {
  it("splits the further origins at commas", () => {
    expect(extraOrigins({})).toEqual([]);
    expect(
      extraOrigins({ OKF_TRUSTED_ORIGINS: " http://192.168.1.20:3382 , ,https://b.example " }),
    ).toEqual(["http://192.168.1.20:3382", "https://b.example"]);
  });

  it("reads each limit as a whole number of at least 1, else leaves it out", () => {
    expect(
      limitsFromEnv({
        OKF_ACCOUNT_SIGN_IN_LIMIT: "8",
        OKF_MCP_LIMIT: "300",
        OKF_COMMENT_LIMIT: "0",
        OKF_SYNC_LIMIT: "two",
        OKF_UPLOAD_LIMIT: "1.5",
      }),
    ).toEqual({
      accountSignIn: 8,
      mcp: 300,
      comments: undefined,
      sync: undefined,
      uploads: undefined,
    });
  });
});
