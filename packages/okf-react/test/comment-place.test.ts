import { describe, expect, it } from "vitest";
import type { CommentKind } from "@okfmono/okf-comments/model";
import { likeness, relocate } from "@okfmono/okf-react/comment-place";

/** Finding the place of a comment again by its excerpt, when its element ID is gone. */

const P = (element: string, excerpt: string, kind: CommentKind = "paragraph") => ({
  element,
  kind,
  excerpt,
});
const PAGE = [
  P("okf-a", "The descaling takes twenty minutes and needs the blue tablet."),
  P("okf-b", "Clean the brew group every week under running water."),
  P("okf-c", "Descaling", "heading"),
  { element: "okf-d", kind: "image" as const, excerpt: "machine.png" },
];

describe("finding a place again", () => {
  it("keeps the stored place while it is there", () => {
    expect(relocate(P("okf-b", "whatever"), PAGE)).toBe("okf-b");
  });

  it("finds a corrected text by its excerpt", () => {
    const comment = P("okf-gone", "The descaling takes 20 minutes and needs the blue tablet.");
    expect(relocate(comment, PAGE)).toBe("okf-a");
    expect(likeness(comment.excerpt, PAGE[0].excerpt)).toBeGreaterThan(0.6);
  });

  it("finds nothing when no text is like enough, or two are alike", () => {
    expect(relocate(P("okf-gone", "A sentence about something else."), PAGE)).toBeNull();
    const twins = [
      P("okf-x", "Rinse the tank with water."),
      P("okf-y", "Rinse the tank with water!"),
    ];
    expect(relocate(P("okf-gone", "Rinse the tank with fresh water."), twins)).toBeNull();
  });

  it("keeps to the kind of the place and finds an image by its file name only", () => {
    expect(relocate(P("okf-gone", "Descaling", "heading"), PAGE)).toBe("okf-c");
    expect(relocate({ element: "okf-gone", kind: "image", excerpt: "machine.png" }, PAGE)).toBe(
      "okf-d",
    );
    expect(
      relocate({ element: "okf-gone", kind: "image", excerpt: "machine2.png" }, PAGE),
    ).toBeNull();
  });

  it("leaves a comment on the page as a whole there", () => {
    expect(relocate({ element: "", kind: "page", excerpt: "" }, PAGE)).toBeNull();
  });
});
