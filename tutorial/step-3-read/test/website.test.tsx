import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, it } from "vitest";

const STEP = path.join(import.meta.dirname, "..");
const before = process.cwd();
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wiki-"));

// The pages read wiki.json and .data of the working directory, as under `next start`.
beforeAll(async () => {
  process.chdir(dir);
  const handbook = path.join(dir, "handbook");
  fs.cpSync(path.join(STEP, "../handbook"), handbook, { recursive: true });
  fs.writeFileSync(
    path.join(handbook, "logo.svg"),
    "<svg xmlns='http://www.w3.org/2000/svg'/>",
  );
  fs.writeFileSync(
    path.join(dir, "wiki.json"),
    JSON.stringify({
      sources: [{ id: "handbook", kind: "directory", directory: handbook, layout: "bundle" }],
    }),
  );
  const { openLibrary, syncLibrary } = await import("../src/library.ts");
  openLibrary();
  await syncLibrary();
});
afterAll(async () => {
  const { closeIndex } = await import("@okfmono/okf-index/read");
  closeIndex();
  process.chdir(before);
  fs.rmSync(dir, { recursive: true });
});

async function read(bundle: string, ...route: string[]) {
  const { default: Page } = await import("../app/read/[bundle]/[[...route]]/page.tsx");
  return renderToStaticMarkup(await Page({ params: Promise.resolve({ bundle, route }) }));
}

async function media(...file: string[]) {
  const { GET } = await import("../app/media/[bundle]/[...file]/route.ts");
  const params = Promise.resolve({ bundle: "handbook", file });
  return GET(new Request("http://localhost/"), { params });
}

it("the start page shows every bundle", async () => {
  const { default: Home } = await import("../app/page.tsx");
  const html = renderToStaticMarkup(Home());
  expect(html).toContain("Team Handbook");
  expect(html).toContain('href="/read/handbook"');
});

it("a page shows its text, and its links lead to pages of the wiki", async () => {
  const html = await read("handbook", "releases", "release-checklist");
  expect(html).toContain("Run every test and wait for the result.");
  expect(html).toContain('href="/read/handbook/releases/rollback"');
});

it("a page shows its title once, also when the text begins with it", async () => {
  expect((await read("handbook")).match(/>Team Handbook<\/h[12]>/g)).toHaveLength(1);
});

it("an address without a page is not found", async () => {
  await expect(read("handbook", "nope")).rejects.toThrow("404");
  await expect(read("nope")).rejects.toThrow("404");
});

it("the search shows its hits", async () => {
  const { default: Search } = await import("../app/search/page.tsx");
  const html = renderToStaticMarkup(
    await Search({ searchParams: Promise.resolve({ q: "relase" }) }),
  );
  expect(html).toContain("Release checklist");
});

it("only the media of the index are served", async () => {
  const image = await media("logo.svg");
  expect(image.headers.get("content-type")).toContain("image/svg+xml");
  expect(image.headers.get("content-security-policy")).toContain("sandbox");
  expect((await media("log.md")).status).toBe(404);
  expect((await media("..", "wiki.json")).status).toBe(404);
});

it("a source that joins while the website runs opens with its text", async () => {
  const notes = path.join(dir, "notes");
  fs.mkdirSync(notes);
  fs.writeFileSync(path.join(notes, "index.md"), "# Notes\n\n* [Tea](tea.md)\n");
  fs.writeFileSync(path.join(notes, "tea.md"), "---\ntype: Note\n---\nGreen, at four.\n");
  const { sources } = JSON.parse(fs.readFileSync("wiki.json", "utf8"));
  sources.push({ id: "notes", kind: "directory", directory: notes, layout: "bundle" });
  fs.writeFileSync("wiki.json", JSON.stringify({ sources }));
  const { syncLibrary } = await import("../src/library.ts");
  await syncLibrary();
  expect(await read("notes", "tea")).toContain("Green, at four.");
});
