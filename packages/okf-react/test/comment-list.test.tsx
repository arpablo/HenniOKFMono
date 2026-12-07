import { describe, expect, it } from "vitest";
import { placeHref } from "@okfmono/okf-react/comment-list";

/** The way from the list of every comment to its place. */
describe("the address of the place of a comment", () => {
  it("names the comment and jumps to its element", () => {
    expect(placeHref({ id: 7, href: "/bundles/b/read/x", element: "okf-1a2b" })).toBe(
      "/bundles/b/read/x?comment=7#okf-1a2b",
    );
    expect(placeHref({ id: 7, href: "/bundles/b?map=m", element: "" })).toBe(
      "/bundles/b?map=m&comment=7",
    );
    expect(placeHref({ id: 7, href: null, element: "x" })).toBeNull();
  });
});
