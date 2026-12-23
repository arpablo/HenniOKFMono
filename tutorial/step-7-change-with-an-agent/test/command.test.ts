import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { APP, EXAMPLES, configure, makeLibrary, writePage } from "./bundles.ts";

let dir: string;
let plants: string;
beforeEach(() => {
  ({ dir, plants } = makeLibrary());
});
afterEach(() => fs.rmSync(dir, { recursive: true }));

/** Runs the command as an editor does, with plain Node.js. */
function app(...args: string[]) {
  return spawnSync(process.execPath, [path.join(APP, "app.ts"), ...args], {
    cwd: dir,
    encoding: "utf8",
  });
}

const LIST = `3 pages need attention.

Ivy  (Plants)
  draft
  plants/ivy.md

Moss  (Plants)
  stale since 2020-05-01
  plants/moss.md

Rose  (Plants)
  stale since 2020-05-01, deprecated
  plants/old/rose.md
`;

it("list asks for a sync while there is none", { timeout: 60_000 }, () => {
  const { status, stderr } = app("list");
  expect(status).toBe(2);
  expect(stderr).toContain("node app.ts sync");
});

it("list prints the pages with their reasons, as of the last sync", { timeout: 60_000 }, () => {
  const synced = app("sync");
  expect(synced.stdout, synced.stderr).toBe("1 bundles, 4 pages\n");
  expect(app("list").stdout).toBe(LIST);

  writePage(plants, "ivy.md", ["title: Ivy", "status: stable"]);
  expect(app("list").stdout).toBe(LIST);
  app("sync");
  expect(app("list").stdout).toMatch(/^2 pages need attention\.\n\nMoss/);
});

it("list prints the date of a page that is due", { timeout: 60_000 }, () => {
  const inTenDays = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
  writePage(plants, "fern.md", ["title: Fern", `stale_after: ${inTenDays}`]);
  app("sync");
  const { stdout } = app("list");
  expect(stdout).toContain("4 pages need attention.");
  expect(stdout).toContain(
    `Fern  (Plants)\n  due on ${inTenDays.slice(0, 10)}\n  plants/fern.md\n`,
  );
  expect(stdout).toContain("Moss  (Plants)\n  stale since 2020-05-01\n");
});

it("a failed sync says why and keeps the list", { timeout: 60_000 }, () => {
  app("sync");
  configure(dir, "gone");
  const { status, stderr } = app("sync");
  expect(status).toBe(1);
  expect(stderr).toContain("The directory gone does not exist.");
  expect(app("list").stdout).toBe(LIST);
});

it("a wrong sources.json stops the sync", { timeout: 60_000 }, () => {
  fs.writeFileSync(path.join(dir, "sources.json"), '{"sources":[{"id":"x","kind":"ftp"}]}');
  const { status, stderr } = app("sync");
  expect(status).toBe(1);
  expect(stderr).toContain('The source "x" is invalid');
});

it("a wrong call ends with exit code 2", { timeout: 60_000 }, () => {
  expect(app().status).toBe(2);
  expect(app("lst").status).toBe(2);
  expect(app("list", "plants").status).toBe(2);
});

it("the application reads the bundles in examples/", { timeout: 60_000 }, () => {
  const { sources } = JSON.parse(fs.readFileSync(path.join(APP, "sources.json"), "utf8"));
  expect(sources).toHaveLength(1);
  expect(path.resolve(APP, sources[0].directory)).toBe(EXAMPLES);
  configure(dir, EXAMPLES);
  expect(app("sync").status).toBe(0);
  const { stdout } = app("list");
  expect(stdout).toContain("okf-acme-retail/metrics/gross-margin-legacy.md");
  expect(stdout).toContain("okf-stackoverflow/tables/stackoverflow_posts.md");
});
