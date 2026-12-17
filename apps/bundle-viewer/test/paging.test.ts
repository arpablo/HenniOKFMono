import { describe, expect, it } from "vitest";
import { pageOfList } from "../src/lib/paging";

const list = Array.from({ length: 45 }, (_, i) => i + 1);

describe("pageOfList", () => {
  it("cuts a list into pages of twenty", () => {
    const first = pageOfList(list, {});
    expect(first.entries).toEqual(list.slice(0, 20));
    expect([first.page, first.pages]).toEqual([1, 3]);
    const last = pageOfList(list, { page: "3" });
    expect(last.entries).toEqual([41, 42, 43, 44, 45]);
  });

  it("reads a wrong page as the first and a page past the end as the last", () => {
    expect(pageOfList(list, { page: "x" }).page).toBe(1);
    expect(pageOfList(list, { page: "0" }).page).toBe(1);
    expect(pageOfList(list, { page: ["9", "1"] }).page).toBe(3);
    expect(pageOfList([], {}).pages).toBe(1);
  });

  it("keeps the scope in the address of another page", () => {
    const { href } = pageOfList(list, {}, "?bundle=lamp-manual");
    expect(href(2)).toBe("?bundle=lamp-manual&page=2");
    expect(href(1)).toBe("?bundle=lamp-manual");
    expect(pageOfList(list, {}).href(2)).toBe("?page=2");
    expect(pageOfList(list, {}).href(1)).toBe("?");
  });
});
