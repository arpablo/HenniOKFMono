import { describe, expect, it } from "vitest";
import { safeReturn, signInPath, tokensPath, withNotice } from "@okfmono/okf-next/paths";

/** The addresses of accounts: where a form may return to, and the notices in the query. */
describe("addresses", () => {
  it("returns only to a path of this application", () => {
    expect(safeReturn("/read/guide/setup")).toBe("/read/guide/setup");
    for (const bad of [
      "//evil.example",
      "https://evil.example",
      "/\\evil",
      "read",
      "",
      "/a\nb",
    ])
      expect(safeReturn(bad)).toBeNull();
    expect(safeReturn(42)).toBeNull();
  });

  it("the sign-in page carries where to return", () => {
    expect(signInPath("/read/a b")).toBe("/sign-in?next=%2Fread%2Fa%20b");
    expect(signInPath("/")).toBe("/sign-in");
    expect(signInPath("//evil.example")).toBe("/sign-in");
    expect(tokensPath("a/b")).toBe("/admin/accounts/a%2Fb");
  });

  it("a notice replaces an older one and stands before the anchor", () => {
    expect(withNotice("/read/x?comment=empty", "comment", null)).toBe("/read/x");
    expect(withNotice("/read/x?q=1&notice=saved", "notice", "removed", "#top")).toBe(
      "/read/x?q=1&notice=removed#top",
    );
  });
});
