import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it } from "vitest";
import { closeIndex } from "@okfmono/okf-index/read";
import Home from "../app/page.tsx";
import { attentionPages } from "../src/attention.ts";
import { syncLibrary } from "../src/library.ts";
import { GET } from "../app/media/[bundle]/[...file]/route.ts";
import Page from "../app/read/[bundle]/[[...route]]/page.tsx";
import { makeLibrary, writePage } from "./bundles.ts";

const before = process.cwd();
let dir: string;
let plants: string;

// The pages read sources.json and .data of the working directory, as under `next start`.
beforeEach(() => {
  ({ dir, plants } = makeLibrary());
  process.chdir(dir);
});
afterEach(() => {
  closeIndex();
  process.chdir(before);
  fs.rmSync(dir, { recursive: true });
});

const home = () => renderToStaticMarkup(Home());
const read = async (bundle: string, ...route: string[]) =>
  renderToStaticMarkup(await Page({ params: Promise.resolve({ bundle, route }) }));
const media = (...file: string[]) =>
  GET(new Request("http://localhost/"), {
    params: Promise.resolve({ bundle: "plants", file }),
  });

it("the start page asks for a sync while there is none", () => {
  expect(home()).toContain("node app.ts sync");
  expect(home()).not.toContain("No page needs attention");
});

it("the start page shows the pages with their reasons and links", async () => {
  await syncLibrary();
  const html = home();
  expect(html).toContain("3 pages need attention.");
  expect(html).toMatch(/href="\/read\/plants\/old\/rose"[^>]*>Rose<\/a>/);
  const rose = html.slice(html.indexOf(">Rose<"));
  expect(rose).toContain("stale since 2020-05-01");
  expect(rose).toContain("deprecated");
  expect(html).not.toContain("Fern");
});

it("the start page shows the date of a page that is due", async () => {
  const inTenDays = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
  writePage(plants, "fern.md", ["title: Fern", `stale_after: ${inTenDays}`]);
  await syncLibrary();
  const html = home();
  expect(html).toContain("4 pages need attention.");
  expect(html).toContain(`due on ${inTenDays.slice(0, 10)}`);
  expect(html).toContain("stale since 2020-05-01");
});

it("a page is due in the 30 days before its date and stale from its date on", async () => {
  await syncLibrary();
  const reasons = (now: string) =>
    attentionPages(new Date(now))?.find((page) => page.title === "Fern")?.reasons;
  expect(reasons("2998-12-01T23:59:59Z")).toBeUndefined();
  expect(reasons("2998-12-02T00:00:00Z")).toEqual(["due on 2999-01-01"]);
  expect(reasons("2998-12-31T23:59:59Z")).toEqual(["due on 2999-01-01"]);
  expect(reasons("2999-01-01T00:00:00Z")).toEqual(["stale since 2999-01-01"]);
});

it("a draft that is due shows both reasons, an unreadable date none", async () => {
  writePage(plants, "ivy.md", [
    "title: Ivy",
    "status: draft",
    "stale_after: 2999-01-01T00:00:00Z",
  ]);
  writePage(plants, "fern.md", ["title: Fern", "stale_after: soon"]);
  await syncLibrary();
  const pages = attentionPages(new Date("2998-12-15T00:00:00Z"));
  expect(pages?.find((page) => page.title === "Ivy")?.reasons).toEqual([
    "due on 2999-01-01",
    "draft",
  ]);
  expect(pages?.map((page) => page.title)).not.toContain("Fern");
});

it("a new sync changes the start page and the page without a restart", async () => {
  await syncLibrary();
  expect(home()).toContain("Moss");
  writePage(plants, "moss.md", ["title: Moss"], "Water it daily.\n");
  writePage(plants, "fern.md", ["title: Fern", "status: draft"]);
  await syncLibrary();
  expect(home()).not.toContain("Moss");
  expect(home()).toContain("Fern");
  expect(await read("plants", "moss")).toContain("Water it daily.");
});

it("the start page says when no page needs attention", async () => {
  for (const file of ["moss.md", "ivy.md", "old/rose.md"]) writePage(plants, file, []);
  await syncLibrary();
  expect(home()).toContain("No page needs attention.");
});

it("a page shows its image, links, sources and replacement", async () => {
  await syncLibrary();
  const html = await read("plants", "old", "rose");
  expect(html).toMatch(/<img[^>]*src="\/media\/plants\/leaf\.svg/);
  expect(html).toContain('href="/read/plants/moss"');
  expect(html).toContain('href="/read/plants/fern"');
  expect(html).toContain('id="source-book"');
  expect(html).toContain("The Rose Book");
});

it("an address without a page is not found", async () => {
  await syncLibrary();
  await expect(read("plants", "nope")).rejects.toThrow("404");
  await expect(read("nope")).rejects.toThrow("404");
});

it("only the media of the index are served", async () => {
  await syncLibrary();
  const image = await media("leaf.svg");
  expect(image.status).toBe(200);
  expect(image.headers.get("content-type")).toContain("image/svg+xml");
  expect(image.headers.get("content-security-policy")).toContain("sandbox");
  expect((await media("fern.md")).status).toBe(404);
  expect((await media("..", "..", "sources.json")).status).toBe(404);
});
