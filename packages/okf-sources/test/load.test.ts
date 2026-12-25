import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { pathToFileURL } from "node:url";
import yazl from "yazl";
import { afterAll, describe, expect, it } from "vitest";
import { gitEnv } from "@okfmono/okf-sources/git";
import {
  bundleRootOf,
  cleanUpStorage,
  loadSource,
  loadSources,
  statesOf,
} from "@okfmono/okf-sources/load";
import type { Source } from "@okfmono/okf-sources/source";
import { FIXTURES, cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/** The five ways a source holds bundles: a directory, a zip file, a Git repository. */

afterAll(cleanUp);

const BUNDLE = {
  "index.md": '---\nokf_version: "0.3"\ntitle: Lamp\n---\n\n* [Care](care.md)\n',
  "care.md": "---\ntype: Task\ntitle: Care\n---\n\nWipe it.\n",
};

async function zipOf(
  out: string,
  files: Record<string, string>,
  links: Record<string, string> = {},
): Promise<string> {
  const zip = new yazl.ZipFile();
  for (const [name, content] of Object.entries(files))
    zip.addBuffer(Buffer.from(content), name);
  for (const [name, target] of Object.entries(links)) {
    zip.addBuffer(Buffer.from(target), name, { mode: 0o120777 });
  }
  zip.end();
  await pipeline(zip.outputStream, fs.createWriteStream(out));
  return out;
}

/** A Git repository with the files committed on `main` and tagged `v1`. */
function repository(files: Record<string, string>): { dir: string; url: string } {
  const dir = tempDir("repo");
  const git = (...args: string[]) =>
    execFileSync(
      "git",
      ["-c", "user.name=Test", "-c", "user.email=test@example.org", ...args],
      { cwd: dir, env: gitEnv({ schemes: ["file:"] }) as NodeJS.ProcessEnv },
    );
  git("init", "--quiet", "--initial-branch=main");
  writeFiles(dir, files);
  git("add", ".");
  git("commit", "--quiet", "-m", "Bundles");
  git("tag", "v1");
  return { dir, url: pathToFileURL(dir).href };
}

const options = () => ({ storage: tempDir("storage"), schemes: ["file:"] });

describe("a directory", () => {
  it("that is one bundle", async () => {
    const dir = path.join(FIXTURES, "okf-acme-retail");
    const r = await loadSource(
      { id: "retail", kind: "directory", directory: dir, layout: "bundle" },
      0,
      options(),
    );
    expect(r.error).toBeNull();
    expect(r.findings).toEqual([]);
    expect(r.bundles).toEqual([
      {
        name: "okf-acme-retail",
        directory: "retail",
        root: dir,
        source: "retail",
        location: "",
        commit: null,
        rank: 0,
      },
    ]);
    expect(r.version).toMatch(/^[0-9a-f]{64}$/);
  });

  it("with several bundles, relative to the base", async () => {
    const r = await loadSource(
      { id: "fixtures", kind: "directory", directory: "bundles", layout: "collection" },
      2,
      { ...options(), base: path.dirname(FIXTURES) },
    );
    expect(r.bundles.map((b) => [b.name, b.directory, b.location, b.rank])).toEqual([
      ["okf-01-legacy", "fixtures/okf-01-legacy", "okf-01-legacy", 2],
      ["okf-02-legacy", "fixtures/okf-02-legacy", "okf-02-legacy", 2],
      ["okf-acme-retail", "fixtures/okf-acme-retail", "okf-acme-retail", 2],
      ["okf-appendix-a", "fixtures/okf-appendix-a", "okf-appendix-a", 2],
    ]);
  });

  it("that is missing or empty gives a finding", async () => {
    const gone = await loadSource(
      { id: "gone", kind: "directory", directory: "/nowhere/at/all", layout: "bundle" },
      0,
      options(),
    );
    expect(gone.findings.map((f) => [f.code, f.scope])).toEqual([["source-fetch", "gone"]]);
    const dir = writeFiles(tempDir("empty"), { "readme.txt": "x", "sub/a.txt": "y" });
    for (const layout of ["bundle", "collection"] as const) {
      const r = await loadSource(
        { id: "e", kind: "directory", directory: dir, layout },
        0,
        options(),
      );
      expect(r.bundles).toEqual([]);
      expect(r.findings.map((f) => f.code)).toEqual(["source-empty"]);
    }
  });
});

describe("a zip file", () => {
  it("is one bundle, also when it holds the bundle in one folder", async () => {
    const dir = tempDir("zips");
    const flat = await zipOf(path.join(dir, "lamp.zip"), BUNDLE);
    await zipOf(
      path.join(dir, "folded.zip"),
      Object.fromEntries(Object.entries(BUNDLE).map(([k, v]) => [`lamp-1.0/${k}`, v])),
    );
    const o = options();
    const a = await loadSource({ id: "a", kind: "zip", file: flat }, 0, o);
    expect(a.error).toBeNull();
    expect(a.bundles).toHaveLength(1);
    expect(a.bundles[0]).toMatchObject({ name: "lamp", directory: "a", source: "a" });
    expect(a.bundles[0].location).toBe(a.states[0]);
    expect(fs.readFileSync(path.join(a.bundles[0].root, "care.md"), "utf8")).toBe(
      BUNDLE["care.md"],
    );
    const b = await loadSource({ id: "b", kind: "zip", file: "folded.zip" }, 1, {
      ...o,
      base: dir,
    });
    expect(b.bundles[0].name).toBe("folded");
    expect(b.bundles[0].location).toBe(`${b.states[0]}/lamp-1.0`);
    expect(fs.existsSync(path.join(b.bundles[0].root, "index.md"))).toBe(true);
    expect(bundleRootOf([{ id: "b", kind: "zip", file: "x" }], o)(b.bundles[0])).toBe(
      b.bundles[0].root,
    );
  });

  it("is unpacked again only when it changed; a broken one keeps the last state", async () => {
    const dir = tempDir("zips");
    const file = await zipOf(path.join(dir, "lamp.zip"), BUNDLE);
    const o = options();
    const source: Source = { id: "lamp", kind: "zip", file };
    const first = await loadSource(source, 0, o);
    const marker = path.join(first.bundles[0].root, "marker");
    fs.writeFileSync(marker, "");
    const again = await loadSource(source, 0, o);
    expect(again.states).toEqual(first.states);
    expect(fs.existsSync(marker)).toBe(true);

    fs.writeFileSync(file, "no zip at all");
    const broken = await loadSource(source, 0, o);
    expect(broken.error).toMatch(/^The zip file cannot be read/);
    expect(broken.findings.map((f) => f.code)).toEqual(["source-fetch"]);
    expect(broken.states).toEqual(first.states);
    expect(broken.bundles).toHaveLength(1);

    await zipOf(file, { ...BUNDLE, "care.md": "---\ntype: Task\ntitle: Care\n---\n\nNew.\n" });
    const changed = await loadSource(source, 0, o);
    expect(changed.states).not.toEqual(first.states);
    cleanUpStorage(o.storage, statesOf([changed]));
    expect(fs.readdirSync(path.join(o.storage, "lamp")).sort()).toEqual([
      changed.states[0],
      "state.json",
    ]);
  });

  it("leaves out symbolic links and the folder of macOS; a missing file is a finding", async () => {
    const dir = tempDir("zips");
    const file = await zipOf(
      path.join(dir, "lamp.zip"),
      { ...BUNDLE, "__MACOSX/._care.md": "x" },
      { "secret.md": "/etc/passwd" },
    );
    const r = await loadSource({ id: "l", kind: "zip", file }, 0, options());
    const root = r.bundles[0].root;
    expect(fs.readdirSync(root).sort()).toEqual(["care.md", "index.md"]);
    const gone = await loadSource({ id: "g", kind: "zip", file: "gone.zip" }, 0, {
      ...options(),
      base: dir,
    });
    expect(gone.error).toBe("The zip file gone.zip does not exist.");
    expect(gone.bundles).toEqual([]);
  });

  it("stops at the limits", async () => {
    const dir = tempDir("zips");
    const file = await zipOf(path.join(dir, "lamp.zip"), BUNDLE);
    const r = await loadSource({ id: "l", kind: "zip", file }, 0, {
      ...options(),
      zipLimits: { entries: 1, bytes: 1000 },
    });
    expect(r.error).toBe("The zip file has more than 1 entries.");
    const s = await loadSource({ id: "s", kind: "zip", file }, 0, {
      ...options(),
      zipLimits: { entries: 10, bytes: 10 },
    });
    expect(s.error).toBe("The zip file unpacks into more than 10 bytes.");
  });
});

describe("a Git repository", () => {
  it("that is one bundle, at a ref and a path", async () => {
    const repo = repository(
      Object.fromEntries(Object.entries(BUNDLE).map(([k, v]) => [`docs/lamp/${k}`, v])),
    );
    const o = options();
    const source: Source = {
      id: "lamp",
      kind: "git",
      url: repo.url,
      ref: "v1",
      path: "docs/lamp",
      layout: "bundle",
    };
    const r = await loadSource(source, 0, o);
    expect(r.error).toBeNull();
    expect(r.version).toMatch(/^[0-9a-f]{40}$/);
    expect(r.bundles).toEqual([
      {
        name: "lamp",
        directory: "lamp",
        root: path.join(o.storage, "lamp", r.states[0]),
        source: "lamp",
        location: r.states[0],
        commit: r.version,
        rank: 0,
      },
    ]);
    expect(fs.readdirSync(r.bundles[0].root).sort()).toEqual(["care.md", "index.md"]);
    // The same commit is not fetched again.
    const again = await loadSource(source, 0, o);
    expect(again.fetchedAt).toBe(r.fetchedAt);
  });

  it("with several bundles, on the default branch", async () => {
    const repo = repository({
      "README.md": "# Bundles\n",
      ...Object.fromEntries(Object.entries(BUNDLE).map(([k, v]) => [`desk/${k}`, v])),
      ...Object.fromEntries(Object.entries(BUNDLE).map(([k, v]) => [`wall/${k}`, v])),
      "assets/logo.svg": "<svg/>",
    });
    const o = options();
    const sources: Source[] = [
      { id: "lamps", kind: "git", url: repo.url, layout: "collection" },
      { id: "local", kind: "directory", directory: FIXTURES, layout: "collection" },
    ];
    const loaded = await loadSources(sources, o);
    const lamps = loaded.results[0];
    expect(lamps.bundles.map((b) => [b.name, b.directory, b.rank])).toEqual([
      ["desk", "lamps/desk", 0],
      ["wall", "lamps/wall", 0],
    ]);
    expect(loaded.bundles.at(-1)?.rank).toBe(1);
    const root = bundleRootOf(sources, o);
    for (const b of loaded.bundles) expect(root(b)).toBe(b.root);
  });

  it("that fails keeps its last state and says why", async () => {
    const repo = repository(BUNDLE);
    const o = options();
    const source: Source = { id: "r", kind: "git", url: repo.url, layout: "bundle" };
    const first = await loadSource(source, 0, o);
    const noRef = await loadSource({ ...source, ref: "nothing" }, 0, o);
    expect(noRef.error).toBe('There is no branch or tag "nothing" in the repository.');
    expect(noRef.states).toEqual(first.states);
    expect(noRef.bundles).toHaveLength(1);
    const noPath = await loadSource({ ...source, id: "p", path: "missing" }, 0, o);
    expect(noPath.error).toBe('There is no path "missing" in this state.');
    expect(noPath.bundles).toEqual([]);
    const refused = await loadSource({ ...source, id: "x" }, 0, { storage: o.storage });
    expect(refused.error).not.toBeNull();
    expect(refused.findings.map((f) => f.code)).toEqual(["source-fetch"]);
  });

  it("gives the token only as a header in the environment of Git", () => {
    const env = gitEnv({ token: "secret" });
    const values = Object.values(env).join("\n");
    expect(values).not.toContain("secret");
    expect(values).toContain(
      `Authorization: Basic ${Buffer.from("x-access-token:secret").toString("base64")}`,
    );
    expect(env.GIT_TERMINAL_PROMPT).toBe("0");
    expect(env.GIT_CONFIG_NOSYSTEM).toBe("1");
  });
});
