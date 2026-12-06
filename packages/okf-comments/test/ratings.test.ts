import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import {
  FAVORITE_FROM,
  RatingError,
  minFromAddress,
  ownRatings,
  pageRating,
  rate,
  ratingSummary,
  summaryOf,
} from "@okfmono/okf-comments/ratings";
import { cleanUp, setAccounts, signInAs, tempDir } from "../../../test-support/helpers";

/** Ratings with stars, by role, on a fresh database per test. */

const PAGE = { bundle: "shop", route: "metrics/revenue", title: "Revenue" };
let admin: SignedIn, ada: SignedIn, bot: SignedIn;
let forget: () => void = () => {};

const as = async (role: SignedIn["role"], username: string) =>
  (await identify(new Headers(await signInAs(role, username))))!;

beforeEach(async () => {
  forget = await setAccounts(tempDir("ratings"));
  admin = await as("admin", "root");
  ada = await as("user", "ada");
  bot = await as("agent", "bot");
});
afterEach(() => {
  forget();
  cleanUp();
});

const fails = async (f: () => Promise<unknown>) => {
  try {
    await f();
  } catch (e) {
    return e instanceof RatingError ? e.code : String(e);
  }
  return null;
};

describe("ratings", () => {
  it("are one per account and page, and everyone sees their average", async () => {
    expect(await rate(ada, PAGE, 5)).toEqual({ stars: 5, summary: { count: 1, average: 5 } });
    await rate(ada, PAGE, 4);
    await rate(admin, PAGE, 2);
    expect(await ratingSummary("shop", "metrics/revenue")).toEqual({ count: 2, average: 3 });
    expect(await pageRating(null, "shop", "metrics/revenue")).toEqual({
      stars: null,
      summary: { count: 2, average: 3 },
    });
    expect((await pageRating(ada, "shop", "metrics/revenue")).stars).toBe(4);
    expect(await rate(ada, PAGE, null)).toEqual({
      stars: null,
      summary: { count: 1, average: 2 },
    });
    expect(await ratingSummary("shop", "other")).toEqual({ count: 0, average: null });
  });

  it("are given by users and admins only, with one to five stars", async () => {
    expect(await fails(() => rate(null, PAGE, 3))).toBe("not-allowed");
    expect(await fails(() => rate(bot, PAGE, 3))).toBe("not-allowed");
    for (const wrong of [0, 6, 2.5, Number.NaN]) {
      expect(await fails(() => rate(ada, PAGE, wrong))).toBe("stars");
    }
    expect(await ownRatings(bot)).toEqual([]);
  });

  it("list the own ratings, the best and newest first", async () => {
    await rate(ada, PAGE, 3);
    await rate(ada, { bundle: "shop", route: "a", title: "A" }, 5);
    await rate(admin, { bundle: "shop", route: "b", title: "B" }, 5);
    const own = await ownRatings(ada);
    expect(own.map((r) => [r.route, r.title, r.stars])).toEqual([
      ["a", "A", 5],
      ["metrics/revenue", "Revenue", 3],
    ]);
  });

  it("round the average and read the threshold from the address", () => {
    expect(summaryOf([5, 4, 4])).toEqual({ count: 3, average: 4.3 });
    expect(minFromAddress("2")).toBe(2);
    expect(minFromAddress("9")).toBe(FAVORITE_FROM);
    expect(minFromAddress(["3"])).toBe(FAVORITE_FROM);
  });
});
