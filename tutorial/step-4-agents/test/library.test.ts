import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";

const STEP = path.join(import.meta.dirname, "..");
const HANDBOOK = path.join(STEP, "../handbook");
// The commands run in a directory of their own, with its own wiki.json and .data.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wiki-"));

function wiki(...args: string[]) {
  return spawnSync(process.execPath, [path.join(STEP, "wiki.ts"), ...args], {
    cwd: dir,
    encoding: "utf8",
  });
}

function configure(...sources: object[]) {
  fs.writeFileSync(path.join(dir, "wiki.json"), JSON.stringify({ sources }));
}

beforeAll(() => {
  configure({ id: "handbook", kind: "directory", directory: HANDBOOK, layout: "bundle" });
});
afterAll(() => fs.rmSync(dir, { recursive: true }));

it("search asks for a sync while there is no index", () => {
  const { status, stderr } = wiki("search", "release");
  expect(status).toBe(2);
  expect(stderr).toContain("node wiki.ts sync");
});

it("sync indexes the sources, search finds a page and forgives a typo", () => {
  expect(wiki("sync").stdout).toBe("1 bundles, 4 pages\n");
  const found = wiki("search", "restore", "backup");
  expect(found.status, found.stderr).toBe(0);
  expect(found.stdout).toContain("1 pages found\nRolling back  (Team Handbook)");
  expect(wiki("search", "relase").stdout).toContain('"relase" read as "release"');
});

it("sync names a source it cannot read and keeps the others", () => {
  configure(
    { id: "handbook", kind: "directory", directory: HANDBOOK, layout: "bundle" },
    { id: "gone", kind: "zip", file: "gone.zip" },
  );
  const { status, stdout } = wiki("sync");
  expect(status).toBe(0);
  expect(stdout).toMatch(/^1 bundles, 4 pages\n {2}gone {2}/);
});

it("a wrong wiki.json stops the command", () => {
  configure({ id: "x", kind: "ftp" });
  const { status, stderr } = wiki("sync");
  expect(status).not.toBe(0);
  expect(stderr).toContain('The source "x" is invalid');
});
