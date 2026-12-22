import { expect, it } from "vitest";
import { compare } from "../src/proposals.ts";

it("the comparison keeps what both texts have and marks the rest", () => {
  const lines = compare("one\ntwo\nthree\n", "\none\n2\nthree\nfour\n");
  expect(lines.map(({ kind, text }) => `${kind} ${text}`)).toEqual([
    "same one",
    "removed two",
    "added 2",
    "same three",
    "added four",
  ]);
});
