import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, onTestFinished } from "vitest";

const STEP = path.join(import.meta.dirname, "..");
const HANDBOOK = path.join(STEP, "../handbook");

/** Runs the command as a user does, with plain Node.js. */
function wiki(...args: string[]) {
  return spawnSync(process.execPath, ["wiki.ts", ...args], { cwd: STEP, encoding: "utf8" });
}

it("list names every page of the handbook", () => {
  const { status, stdout } = wiki("list", HANDBOOK);
  expect(status).toBe(0);
  expect(stdout).toMatch(/^Team Handbook, 4 pages/);
  expect(stdout).toContain("releases/rollback.md  Rolling back");
});

it("check passes a sound bundle", () => {
  const { status, stdout } = wiki("check", HANDBOOK);
  expect(status).toBe(0);
  expect(stdout).toContain("follows OKF 0.3, errors: 0, warnings: 0");
});

it("check fails broken front matter and names a dead link", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wiki-"));
  onTestFinished(() => fs.rmSync(dir, { recursive: true }));
  fs.cpSync(HANDBOOK, dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "first-day.md"), "---\ntype: Guide\ntags: [accounts\n---\n");
  fs.appendFileSync(path.join(dir, "meetings.md"), "\nSee [the rooms](rooms.md).\n");
  const { status, stdout } = wiki("check", dir);
  expect(status, stdout).toBe(1);
  expect(stdout).toMatch(/error {2}first-day\.md/);
  expect(stdout).toMatch(/meetings\.md:\d+ .*rooms\.md/);
});

it("a wrong call ends with exit code 2", () => {
  expect(wiki().status).toBe(2);
  expect(wiki("check", "no-such-folder").status).toBe(2);
});
