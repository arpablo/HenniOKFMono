import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { sourceVersion } from "../src/lib/release-version";

const APP = path.resolve(import.meta.dirname, "..");
let directory: string;

const git = (...args: string[]) =>
  execFileSync(
    "git",
    [
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@example.com",
      "-c",
      "commit.gpgsign=false",
      ...args,
    ],
    { cwd: directory, stdio: ["ignore", "pipe", "ignore"] },
  );

beforeEach(() => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), "okf-version-"));
  fs.copyFileSync(path.join(APP, "version.txt"), path.join(directory, "version.txt"));
  fs.writeFileSync(
    path.join(directory, ".gitattributes"),
    "version.txt text eol=lf export-subst\n",
  );
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "one");
});
afterEach(() => fs.rmSync(directory, { recursive: true, force: true }));

it("asks a clone for the release and the commits since", () => {
  expect(sourceVersion(directory)).toBeNull();
  git("tag", "v1.2.3");
  expect(sourceVersion(directory)).toBe("v1.2.3");
  git("commit", "-qm", "two", "--allow-empty");
  expect(sourceVersion(directory)).toMatch(/^v1\.2\.3-1-g[0-9a-f]+$/);
});

it("takes the version Git wrote into the packed source code", () => {
  git("tag", "v1.2.3");
  const packed = git("archive", "--format=tar", "HEAD", "version.txt").toString();
  expect(packed).toContain("v1.2.3\n");
  fs.writeFileSync(path.join(directory, "version.txt"), "v9.9.9\n");
  expect(sourceVersion(directory)).toBe("v9.9.9");
});
