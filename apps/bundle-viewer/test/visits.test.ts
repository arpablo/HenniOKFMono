import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { FIRST_COOKIE } from "../src/lib/visit-page";
import { KEPT_DAYS, VISITS_FILE, countVisit, isBot, visitSummary } from "../src/lib/visits";
import { proxy } from "../src/proxy";

/** The daily counter: numbers per day and nothing about who came. */

afterEach(cleanUp);

const NOW = new Date("2026-12-23T23:59:00Z");
const guest = { page: "home", signedIn: false, first: false } as const;
const both = { listed: 2, sumDays: 30 };
const stored = (data: string) => fs.readFileSync(path.join(data, VISITS_FILE), "utf8");

describe("the daily counter", () => {
  it("counts by page, sign-in and first visit and stores nothing else", () => {
    const data = tempDir("visits");
    countVisit(data, guest, NOW);
    countVisit(data, guest, NOW);
    countVisit(data, { page: "home", signedIn: true, first: true }, NOW);
    countVisit(data, { page: "welcome", signedIn: false, first: true }, NOW);
    countVisit(data, { page: "welcome", signedIn: true, first: false }, NOW);
    expect(JSON.parse(stored(data))).toEqual({
      days: {
        "2026-12-23": { homeGuests: 2, homeSignedIn: 1, welcome: 2, welcomeFirst: 1 },
      },
    });
  });

  it("lists days without a visit and sums more days than it lists", () => {
    const data = tempDir("visits-days");
    countVisit(data, guest, new Date("2026-12-01T12:00:00Z"));
    countVisit(data, guest, new Date("2026-11-01T12:00:00Z"));
    countVisit(data, guest, NOW);
    const { days, sum } = visitSummary(data, both, NOW);
    expect(days.map((d) => [d.date, d.homeGuests])).toEqual([
      ["2026-12-23", 1],
      ["2026-12-22", 0],
    ]);
    expect(sum.homeGuests).toBe(2);
  });

  it("begins a new day at midnight UTC and drops the days past the limit", () => {
    const data = tempDir("visits-old");
    countVisit(data, guest, NOW);
    const later = (n: number) => new Date(NOW.getTime() + n * 86_400_000);
    countVisit(data, guest, new Date("2026-12-24T00:00:00Z"));
    expect(Object.keys(JSON.parse(stored(data)).days)).toEqual(["2026-12-23", "2026-12-24"]);
    countVisit(data, guest, later(KEPT_DAYS - 1));
    expect(JSON.parse(stored(data)).days).toHaveProperty("2026-12-23");
    countVisit(data, guest, later(KEPT_DAYS));
    expect(JSON.parse(stored(data)).days).not.toHaveProperty("2026-12-23");
  });

  it("shows zeros without a file and starts anew from a faulty one", () => {
    const data = tempDir("visits-faulty");
    expect(visitSummary(data, both, NOW).sum.homeGuests).toBe(0);
    fs.writeFileSync(path.join(data, VISITS_FILE), "{");
    countVisit(data, guest, NOW);
    expect(visitSummary(data, both, NOW).sum.homeGuests).toBe(1);
  });

  it("sieves out programs that name themselves", () => {
    expect(isBot(null)).toBe(true);
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(
      isBot("Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15"),
    ).toBe(false);
  });
});

describe("the mark of a first visit", () => {
  const open = (at: string) =>
    proxy(new NextRequest(`http://localhost${at}`, { headers: { accept: "text/html" } }));

  it("is set only when the start page leads to the welcome page", () => {
    expect(open("/").cookies.get(FIRST_COOKIE)).toMatchObject({
      value: "1",
      path: "/api/visit",
    });
    expect(open("/tags").cookies.get(FIRST_COOKIE)).toBeUndefined();
  });
});
