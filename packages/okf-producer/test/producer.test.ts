import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { gitEnv } from "@okfmono/okf-sources/git";
import { loadSource } from "@okfmono/okf-sources/load";
import { runConverter } from "@okfmono/okf-producer/command";
import { type Converter, ProducerError } from "@okfmono/okf-producer/converter";
import { prepareBundle, produce } from "@okfmono/okf-producer/produce";
import { MANIFEST, publish } from "@okfmono/okf-producer/publish";
import { type ServeOptions, serve } from "@okfmono/okf-producer/serve";
import { commitTimes, openSource } from "@okfmono/okf-producer/source";
import { checkSourceCommand } from "@okfmono/okf-producer/check-source";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";
import { sha256, startServiceHost } from "../../../test-support/service-host";

/** The framework for converters, with a small converter of text files. */

afterAll(cleanUp);

/** Makes one page per `.txt` file and copies every other file. */
const texts: Converter = {
  name: "texts",
  version: "1.0.0",
  layout: "bundle",
  async convert(source, { author, report }) {
    const files: Record<string, string | Buffer | { file: string }> = {};
    const links: string[] = [];
    for (const f of source.files) {
      if (!f.path.endsWith(".txt")) {
        files[f.path] = source.copy(f.path);
        report("copied as it is", f.path);
        continue;
      }
      const page = f.path.replace(/\.txt$/, ".md");
      const by = author
        ? `generated: { by: "${author}", at: "${f.changedAt.slice(0, 19)}Z" }\n`
        : "";
      files[page] = `---\ntype: Note\ntitle: ${page}\n${by}---\n\n${source.text(f.path)}\n`;
      links.push(`* [${page}](${page})`);
    }
    files["index.md"] = `---\nokf_version: "0.3"\ntitle: Texts\n---\n\n${links.join("\n")}\n`;
    return links.length > 0 ? [{ id: "texts", files }] : [];
  },
};
/** The same, one bundle per folder. */
const shelves: Converter = {
  ...texts,
  name: "shelves",
  layout: "collection",
  async convert(source) {
    const folders = source.files.filter((f) => f.path.includes("/"));
    const ids = [...new Set(folders.map((f) => f.path.split("/")[0]))];
    return ids.map((id) => ({ id, files: { "index.md": `# ${id}\n` } }));
  },
};

const SCHEMES = ["file:"];
const AS = ["-c", "user.name=Test", "-c", "user.email=test@example.org"];
function git(dir: string, ...args: string[]): string {
  return execFileSync("git", ["-C", dir, ...AS, ...args], {
    env: { ...gitEnv({ schemes: SCHEMES }), ...DATES } as NodeJS.ProcessEnv,
    encoding: "utf8",
  }).trim();
}
let DATES: Record<string, string> = {};
function commit(dir: string, files: Record<string, string>, at = "2026-01-02T03:04:05Z") {
  writeFiles(dir, files);
  DATES = { GIT_COMMITTER_DATE: at, GIT_AUTHOR_DATE: at };
  git(dir, "add", ".");
  git(dir, "commit", "--quiet", "-m", "Change");
  DATES = {};
  return git(dir, "rev-parse", "HEAD");
}
/** A bare repository, as a host keeps it, and a clone to work in. */
function repository(files?: Record<string, string>) {
  const root = tempDir("remote");
  const bare = path.join(root, "bare.git");
  const clone = path.join(root, "clone");
  fs.mkdirSync(bare);
  git(bare, "init", "--quiet", "--bare", "--initial-branch=main");
  const url = pathToFileURL(bare).href;
  execFileSync("git", ["clone", "--quiet", bare, clone], { stdio: "ignore" });
  if (files) {
    commit(clone, files);
    git(clone, "push", "--quiet", "origin", "HEAD:main");
  }
  return { bare, clone, url };
}

let source: string;
let cache: string;
beforeEach(() => {
  source = tempDir("source");
  cache = tempDir("cache");
  writeFiles(source, {
    "one.txt": "First.",
    "deep/two.txt": "Second.",
    "img/über #1.png": "PNG",
    ".hidden/secret.txt": "Hidden.",
    "drafts/three.txt": "Draft.",
  });
});
const open = (more = {}) => openSource({ source, cache, exclude: ["drafts/"], ...more });
const made = async (converter = texts) => (await produce(converter, await open())).bundles;

describe("opening a source", () => {
  it("lists a directory without hidden, excluded and linked files", async () => {
    fs.symlinkSync(path.join(source, "one.txt"), path.join(source, "link.txt"));
    const s = await open();
    expect(s.files.map((f) => f.path)).toEqual(["deep/two.txt", "img/über #1.png", "one.txt"]);
    expect(s.text("one.txt")).toBe("First.");
    expect(() => s.text("../x")).toThrow("no file");
    expect((await open()).version).toBe(s.version);
    fs.rmSync(path.join(source, "one.txt"));
    expect((await open()).version).not.toBe(s.version);
  });

  it("fetches a repository, with the time of the last commit of each file", async () => {
    const r = repository({ "a.txt": "A", "b c.txt": "B" });
    commit(r.clone, { "a.txt": "A2" }, "2026-03-04T05:06:07Z");
    git(r.clone, "push", "--quiet", "origin", "HEAD:main");
    const from = { source: r.url, schemes: SCHEMES };
    const s = await open(from);
    expect(s.files.map((f) => [f.path, f.changedAt])).toEqual([
      ["a.txt", "2026-03-04T05:06:07.000Z"],
      ["b c.txt", "2026-01-02T03:04:05.000Z"],
    ]);
    expect(s.version).toBe(git(r.clone, "rev-parse", "HEAD"));
    commit(r.clone, { "a.txt": "A3" });
    git(r.clone, "push", "--quiet", "origin", "HEAD:main");
    const next = await open(from);
    expect(next.text("a.txt")).toBe("A3");
    // Who still delivers the state before can read it.
    expect(s.text("a.txt")).toBe("A2");
  });

  it("takes one folder of a repository as the source", async () => {
    // The brackets would be a pattern for Git, which also fits "notes a".
    const sub = "other/notes [a]";
    const r = repository({
      [`${sub}/one.txt`]: "1",
      [`${sub}/deep/two.txt`]: "2",
      [`${sub}/drafts/x.txt`]: "X",
      "other/notes a/no.txt": "N",
      "root.txt": "R",
    });
    const push = () => git(r.clone, "push", "--quiet", "origin", "HEAD:main");
    const first = git(r.clone, "rev-parse", "HEAD");
    commit(r.clone, { "root.txt": "R2" }, "2026-02-02T00:00:00Z");
    push();
    const from = { source: r.url, schemes: SCHEMES, path: `/${sub}/` };
    const s = await open(from);
    expect(s.name).toBe("notes [a]");
    expect(s.files.map((f) => [f.path, f.changedAt])).toEqual([
      ["deep/two.txt", "2026-01-02T03:04:05.000Z"],
      ["one.txt", "2026-01-02T03:04:05.000Z"],
    ]);
    expect(s.text("deep/two.txt")).toBe("2");
    expect(s.version).toBe(first);
    const [state] = fs.readdirSync(cache).filter((n) => n.startsWith("state-"));
    expect(fs.readdirSync(path.join(cache, state, "other"))).toEqual(["notes [a]"]);

    // A commit beside the folder is no change, one in it is, a deletion too.
    commit(r.clone, { "other/notes a/no.txt": "N2" });
    push();
    expect((await open(from)).version).toBe(first);
    fs.rmSync(path.join(r.clone, sub, "deep"), { recursive: true });
    const second = commit(r.clone, { [`${sub}/one.txt`]: "1b" }, "2026-03-03T00:00:00Z");
    push();
    const next = await open(from);
    expect(next.version).toBe(second);
    expect(next.files).toMatchObject([
      { path: "one.txt", changedAt: "2026-03-03T00:00:00.000Z" },
    ]);
    expect(s.text("one.txt")).toBe("1");

    for (const path of ["other/none", "root.txt"]) {
      await expect(open({ ...from, path })).rejects.toThrow(`holds no folder ${path}`);
    }
    await expect(open({ ...from, path: "../x" })).rejects.toThrow('without ".."');
  });

  it("takes a branch or a tag of a repository", async () => {
    const r = repository({ "a.txt": "main" });
    git(r.clone, "checkout", "--quiet", "-b", "next/one");
    commit(r.clone, { "a.txt": "next" });
    git(r.clone, "tag", "-a", "v1", "-m", "One");
    git(r.clone, "push", "--quiet", "origin", "next/one", "v1");
    // Written anew, as after a forced push.
    git(r.clone, "commit", "--quiet", "--amend", "-m", "Other");
    git(r.clone, "push", "--quiet", "--force", "origin", "next/one");
    const from = { source: r.url, schemes: SCHEMES };
    expect((await open(from)).text("a.txt")).toBe("main");
    const tagged = await open({ ...from, ref: "v1" });
    expect(tagged.text("a.txt")).toBe("next");
    expect(tagged.version).toBe(git(r.clone, "rev-parse", "v1^{}"));
    const branch = await open({ ...from, ref: "next/one" });
    expect(branch.version).toBe(git(r.clone, "rev-parse", "HEAD"));
    await expect(open({ ...from, ref: "none" })).rejects.toThrow('no branch or tag "none"');
    await expect(open({ ...from, ref: "-x" })).rejects.toThrow("no name of a branch");
  });

  it("takes one folder of a directory as the source", async () => {
    const s = await open({ path: "deep" });
    expect([s.name, s.files.map((f) => f.path)]).toEqual(["deep", ["two.txt"]]);
    await expect(open({ path: "none" })).rejects.toThrow("holds no folder none");
    await expect(open({ path: "deep/../.." })).rejects.toThrow('without ".."');
    await expect(open({ ref: "main" })).rejects.toThrow("Only a repository has a branch");
  });

  it("reads the times out of what Git prints", () => {
    const log =
      "\x012026-01-02T00:00:00Z\0\nb.txt\0a.txt\0\0\x012025-01-01T00:00:00Z\0\na.txt\0";
    expect([...commitTimes(log)]).toEqual([
      ["b.txt", "2026-01-02T00:00:00.000Z"],
      ["a.txt", "2026-01-02T00:00:00.000Z"],
    ]);
  });

  it("refuses what is no source, with a reason", async () => {
    await expect(open({ source: "/nowhere" })).rejects.toThrow("no directory");
    await expect(open({ source: "git@example.org:a/b.git" })).rejects.toThrow("not over SSH");
    await expect(open({ source: "https://u:p@example.org/a.git" })).rejects.toThrow("neither");
    await expect(open({ source: "file:///x" })).rejects.toThrow("https://");
  });
});

describe("the bundles of a converter", () => {
  const files = { "index.md": "# A\n", "a.md": "A" };

  it("have a version of converter, paths and contents", async () => {
    const version = async (f: Record<string, string>, c = texts) =>
      (await prepareBundle(c, { id: "a", files: f })).version;
    const first = await version(files);
    expect(await version({ "a.md": "A", "index.md": "# A\n" })).toBe(first);
    expect(await version({ "index.md": "# A\n" })).not.toBe(first);
    expect(await version({ ...files, "a.md": "B" })).not.toBe(first);
    expect(await version(files, { ...texts, version: "1.0.1" })).not.toBe(first);
  });

  it("are refused when a reader could not take them", async () => {
    const refused = (id: string, f: Record<string, string>) =>
      expect(prepareBundle(texts, { id, files: f })).rejects;
    await refused("A b", files).toThrow("needs an id");
    await refused("a", { "../a.md": "" }).toThrow("path");
    await refused("a", { ".git/config.md": "" }).toThrow("path");
    await refused("a", { "A.md": "", "a.md": "" }).toThrow("the same name");
    await refused("a", { "a.txt": "" }).toThrow("no Markdown");
  });

  it("are never none, and one for a converter of one bundle", async () => {
    const giving = (n: number): Converter => ({
      ...texts,
      convert: async () => Array.from({ length: n }, (_, i) => ({ id: `b${i}`, files })),
    });
    await expect(produce(giving(0), await open())).rejects.toThrow("gives no bundle");
    await expect(produce(giving(2), await open())).rejects.toThrow("one bundle");
    expect(
      (await produce({ ...giving(2), layout: "collection" }, await open())).bundles,
    ).toHaveLength(2);
  });
});

describe("a converter as a web service", () => {
  const start = (more: Partial<ServeOptions> = {}) =>
    serve({ converter: texts, open: () => open(), token: "t", port: 0, ...more });
  const load = (url: string, storage = tempDir("storage")) =>
    loadSource({ id: "s", kind: "service", url }, 0, { storage, token: () => "t" });

  it.each(["directory", "zip"] as const)("is read by the viewer as %s", async (format) => {
    const service = await start({ format });
    try {
      const storage = tempDir("storage");
      const r = await load(service.url, storage);
      expect(r).toMatchObject({ error: null, producer: "texts/1.0.0" });
      const [bundle] = r.bundles;
      expect(bundle.version).toBe((await made())[0].version);
      expect(fs.readFileSync(path.join(bundle.root, "one.md"), "utf8")).toContain("First.");
      expect(fs.readFileSync(path.join(bundle.root, "img/über #1.png"), "utf8")).toBe("PNG");
      writeFiles(source, { "one.txt": "Changed." });
      const next = await load(service.url, storage);
      expect(fs.readFileSync(path.join(next.bundles[0].root, "one.md"), "utf8")).toContain(
        "Changed.",
      );
    } finally {
      await service.close();
    }
  });

  it("delivers a version to its end while a newer one is there", async () => {
    const service = await start({ token: null });
    try {
      const list = async () => (await (await fetch(service.url)).json()).bundles[0];
      const old = new URL((await list()).url, service.url);
      writeFiles(source, { "one.txt": "Changed." });
      expect(new URL((await list()).url, service.url).href).not.toBe(old.href);
      const page = await fetch(new URL("content/one.md", old));
      expect(await page.text()).toContain("First.");
    } finally {
      await service.close();
    }
  });

  it("answers 503 when it cannot convert, so that the viewer keeps its state", async () => {
    const errors: unknown[] = [];
    const service = await start({ onError: (e) => errors.push(e) });
    try {
      const storage = tempDir("storage");
      const first = await load(service.url, storage);
      fs.rmSync(source, { recursive: true });
      const r = await load(service.url, storage);
      expect(r.error).toContain("503");
      expect(r.bundles).toEqual(first.bundles);
      expect(errors[0]).toBeInstanceOf(ProducerError);
      // The answer does not name the path of this computer.
      const answer = await fetch(service.url, { headers: { authorization: "Bearer t" } });
      expect(await answer.text()).not.toContain(source);
    } finally {
      await service.close();
    }
  });

  it("answers with the last bundles while a conversion takes long", async () => {
    let slow: Promise<void> | null = null;
    const service = await start({
      token: null,
      waitMs: 20,
      open: async () => {
        await slow;
        return open();
      },
    });
    try {
      let status = 503;
      while (status === 503) ({ status } = await fetch(service.url));
      let go = () => {};
      slow = new Promise((ready) => (go = ready));
      expect((await fetch(service.url)).status).toBe(200);
      go();
    } finally {
      await service.close();
    }
  });

  it("refuses without its token, other methods and unknown addresses", async () => {
    const service = await start();
    try {
      const status = async (url: string, init?: RequestInit) => (await fetch(url, init)).status;
      const headers = { authorization: "Bearer t" };
      expect(await status(service.url)).toBe(401);
      expect(await status(service.url, { headers: { authorization: "Bearer x" } })).toBe(401);
      expect(await status(service.url, { headers })).toBe(200);
      expect(await status(service.url, { headers, method: "POST" })).toBe(405);
      expect(await status(`${service.url}/texts/x`, { headers })).toBe(404);
      const { url } = (await (await fetch(service.url, { headers })).json()).bundles[0];
      const base = new URL("content/", new URL(url, service.url)).href;
      expect(await status(`${base}..%2f..%2fetc%2fpasswd`, { headers })).toBe(404);
    } finally {
      await service.close();
    }
    await expect(start({ token: null, ...{ host: "0.0.0.0" } })).rejects.toThrow(
      "needs a token",
    );
  });
});

describe("publishing into a folder", () => {
  let target: string;
  beforeEach(() => {
    target = tempDir("target");
  });
  const there = () =>
    fs
      .readdirSync(target, { recursive: true, encoding: "utf8" })
      .filter((p) => fs.statSync(path.join(target, p)).isFile())
      .map((p) => p.replaceAll("\\", "/"))
      .sort();

  it("writes only what changed and removes what is gone", async () => {
    const first = await publish(texts, await made(), { target });
    expect(first.written).toHaveLength(4);
    expect(there()).toEqual([MANIFEST, "deep/two.md", "img/über #1.png", "index.md", "one.md"]);
    expect(await publish(texts, await made(), { target })).toMatchObject({
      written: [],
      removed: [],
    });
    fs.rmSync(path.join(source, "deep"), { recursive: true });
    const next = await publish(texts, await made(), { target });
    expect(next).toMatchObject({ written: ["index.md"], removed: ["deep/two.md"] });
    expect(fs.existsSync(path.join(target, "deep"))).toBe(false);
  });

  it("stops at files of someone else and touches nothing", async () => {
    writeFiles(target, { "notes.md": "Mine." });
    await expect(publish(texts, await made(), { target })).rejects.toThrow("notes.md");
    expect(there()).toEqual(["notes.md"]);
    await publish(texts, await made(), { target, path: "texts" });
    writeFiles(target, { "texts/mine.md": "Mine." });
    await expect(publish(texts, await made(), { target, path: "texts" })).rejects.toThrow(
      "mine.md",
    );
    fs.rmSync(path.join(target, "texts/mine.md"));
    await expect(
      publish(shelves, await made(shelves), { target, path: "texts" }),
    ).rejects.toThrow("another converter");
    await expect(publish(texts, await made(), { target, path: "../x" })).rejects.toThrow(
      "--path",
    );
  });

  it("follows neither a link nor a list that leads out of the folder", async () => {
    const outside = tempDir("outside");
    writeFiles(outside, { "keep.md": "Keep." });
    const list = (files: string[]) =>
      fs.writeFileSync(
        path.join(target, MANIFEST),
        JSON.stringify({ producer: "texts", files }),
      );
    list([path.relative(target, path.join(outside, "keep.md")).replaceAll("\\", "/")]);
    await publish(texts, await made(), { target });
    expect(fs.readdirSync(outside)).toEqual(["keep.md"]);
    fs.rmSync(path.join(target, "deep"), { recursive: true });
    list(["deep"]);
    fs.symlinkSync(outside, path.join(target, "deep"));
    await expect(publish(texts, await made(), { target })).rejects.toThrow("did not write");
    expect(fs.readdirSync(outside)).toEqual(["keep.md"]);
  });

  it("gives every bundle of a collection its folder", async () => {
    await publish(shelves, await made(shelves), { target });
    expect(there()).toContain("deep/index.md");
  });
});

describe("publishing into a repository", () => {
  const to = (url: string, more = {}) => ({
    target: url,
    path: "bundles/texts",
    schemes: SCHEMES,
    ...more,
  });
  const show = (bare: string, file: string) => git(bare, "show", `main:${file}`);

  it("makes one commit for a change, and none without", async () => {
    const r = repository({ "README.md": "Mine.", ".gitignore": "*.png\n" });
    const done = await publish(texts, await made(), to(r.url));
    expect(done).toMatchObject({ branch: "main", commit: git(r.bare, "rev-parse", "main") });
    expect(show(r.bare, "README.md")).toBe("Mine.");
    expect(show(r.bare, "bundles/texts/one.md")).toContain("First.");
    expect(show(r.bare, "bundles/texts/img/über #1.png")).toBe("PNG");
    expect((await publish(texts, await made(), to(r.url))).commit).toBeNull();
    expect(git(r.bare, "rev-list", "--count", "main")).toBe("2");
  });

  it("starts an empty repository and a new branch", async () => {
    const empty = repository();
    await publish(texts, await made(), to(empty.url));
    expect(show(empty.bare, "bundles/texts/one.md")).toContain("First.");
    const r = repository({ "README.md": "Mine." });
    await publish(texts, await made(), to(r.url, { branch: "okf" }));
    expect(git(r.bare, "ls-tree", "--name-only", "okf")).toBe("README.md\nbundles");
    expect(git(r.bare, "ls-tree", "--name-only", "main")).toBe("README.md");
  });

  it("keeps the commit of someone who was faster", async () => {
    const r = repository({ "README.md": "Mine." });
    let once = true;
    const check = async () => {
      if (!once) return;
      once = false;
      commit(r.clone, { "README.md": "Changed meanwhile." });
      git(r.clone, "push", "--quiet", "origin", "HEAD:main");
    };
    await publish(texts, await made(), to(r.url, { check }));
    expect(show(r.bare, "README.md")).toBe("Changed meanwhile.");
    expect(show(r.bare, "bundles/texts/one.md")).toContain("First.");
    expect(git(r.bare, "rev-list", "--count", "main")).toBe("3");
  });

  it("refuses a folder that is a link", async () => {
    const r = repository({ "README.md": "Mine." });
    fs.symlinkSync(tempDir("outside"), path.join(r.clone, "bundles"));
    commit(r.clone, {});
    git(r.clone, "push", "--quiet", "origin", "HEAD:main");
    await expect(publish(texts, await made(), to(r.url))).rejects.toThrow("a file or a link");
  });

  it("needs a folder of its own", async () => {
    const r = repository({ "README.md": "Mine." });
    await expect(publish(texts, await made(), to(r.url, { path: "" }))).rejects.toThrow(
      "--path",
    );
    await expect(publish(texts, await made(), to(r.url, { path: ".git" }))).rejects.toThrow(
      "--path",
    );
  });
});

describe("the command line of a converter", () => {
  async function run(argv: string[], more = {}) {
    const lines: string[] = [];
    const out = { log: (t: string) => lines.push(t), error: (t: string) => lines.push(t) };
    const code = await runConverter(texts, argv, {
      command: "texts",
      env: {},
      cwd: path.dirname(source),
      out,
      ...more,
    });
    return { code, text: lines.join("\n") };
  }

  it("publishes, with the findings of the viewer", async () => {
    const target = tempDir("target");
    const from = ["--source", path.basename(source), "--exclude", "drafts"];
    const { code, text } = await run([
      "publish",
      ...from,
      "--target",
      target,
      "--author",
      "human:anna",
    ]);
    expect(text).toContain("img/über #1.png: copied as it is");
    expect(text).toMatch(/3 pages, 0 errors/);
    expect(text).toContain("4 files changed.");
    expect(code).toBe(0);
    expect(fs.readFileSync(path.join(target, "one.md"), "utf8")).toContain('by: "human:anna"');
  });

  it("converts a folder and a branch of a repository", async () => {
    const r = repository({ "root.txt": "R" });
    git(r.clone, "checkout", "--quiet", "-b", "next");
    commit(r.clone, { "in/notes/one.txt": "1" });
    git(r.clone, "push", "--quiet", "origin", "next");
    const target = tempDir("target");
    const { code, text } = await run(
      [
        ...["publish", "--source", r.url, "--source-path", "in/notes"],
        ...["--source-branch", "next", "--target", target],
      ],
      { schemes: SCHEMES },
    );
    expect(text).toContain("2 files changed.");
    expect(code).toBe(0);
    expect(fs.readdirSync(target).filter((n) => n.endsWith(".md"))).toEqual([
      "index.md",
      "one.md",
    ]);
  });

  it("serves until it is ended, for a check of the service", async () => {
    const end = new AbortController();
    const seen: string[] = [];
    let ready: (url: string) => void;
    const url = new Promise<string>((r) => (ready = r));
    const served = runConverter(texts, ["serve", "--source", source, "--port", "0"], {
      command: "texts",
      env: { OKF_PRODUCER_TOKEN: "t" },
      signal: end.signal,
      out: {
        log: (t) => {
          const at = /http:\S+bundles/.exec(t);
          if (at) ready(at[0]);
        },
        error: (t) => seen.push(t),
      },
    });
    const out = { log: (t: string) => seen.push(t), error: (t: string) => seen.push(t) };
    const variable = ["--token-variable", "OKF_SOURCE_T"];
    const code = await checkSourceCommand([await url, ...variable], { OKF_SOURCE_T: "t" }, out);
    expect(seen.join("\n")).toContain("Two fetches gave the same versions and contents.");
    expect(code).toBe(0);
    expect(await checkSourceCommand([await url], {}, out)).toBe(1);
    expect(seen.at(-1)).toContain("(401)");
    end.abort();
    expect(await served).toBe(0);
  });

  it("explains a wrong call", async () => {
    expect((await run([])).code).toBe(2);
    expect((await run(["serve"])).text).toContain("--source is missing");
    expect((await run(["publish", "--source", source])).text).toContain("--target is missing");
    expect((await run(["serve", "--source", source, "--path", "x"])).text).toContain(
      "serve takes no --path",
    );
    const inside = await run(["publish", "--source", source, "--target", `${source}/out`]);
    expect(inside).toMatchObject({
      code: 1,
      text: expect.stringContaining("lie in each other"),
    });
    // Beside the folder of the source, though inside of what holds it.
    const beside = ["--source", source, "--source-path", "deep", "--target", `${source}/out`];
    expect((await run(["publish", ...beside])).code).toBe(0);
    const branch = await run(["serve", "--source", source, "--source-branch", "x"]);
    const out = await run(["serve", "--source", source, "--source-path", "../x"]);
    expect(out).toMatchObject({ code: 1, text: expect.stringContaining('without ".."') });
    expect(branch).toMatchObject({
      code: 2,
      text: expect.stringContaining("needs a repository as the source"),
    });
    expect((await run(["--help"])).code).toBe(0);
  });
});

describe("npm run check-source", () => {
  it("runs in Node.js without a build", () => {
    const script = path.join(import.meta.dirname, "../scripts/check-source.mjs");
    const text = execFileSync(process.execPath, [script, "--help"], { encoding: "utf8" });
    expect(text).toContain("--token-variable");
  });

  it("finds a version that changes without the content, and the reverse", async () => {
    const host = await startServiceHost();
    const lines: string[] = [];
    const out = { log: (t: string) => lines.push(t), error: (t: string) => lines.push(t) };
    try {
      let n = 0;
      const files = { "index.md": '---\nokf_version: "0.3"\n---\n\n# A\n' };
      host.bundles = {
        clock: {
          files,
          get version() {
            return String(n++);
          },
        },
        lazy: { version: "1", files },
      };
      // `lazy` gives another text at every fetch; the list and the file have to agree.
      host.answers["/okf/content/lazy/files"] = (_, response) => {
        n++;
        const text = '---\nokf_version: "0.3"\n---\n\n# ' + "x".repeat(n) + "\n";
        host.answers["/okf/content/lazy/index.md"] = (__, r) => r.end(text);
        response.end(
          JSON.stringify({
            files: [{ path: "index.md", size: text.length, sha256: sha256(text) }],
          }),
        );
      };
      expect(await checkSourceCommand([host.url], {}, out)).toBe(1);
      const text = lines.join("\n");
      expect(text).toContain("clock: the version changed between two fetches");
      expect(text).toContain("lazy: the content changed between two fetches");
      expect(await checkSourceCommand(["ftp://x"], {}, out)).toBe(2);
      expect(
        await checkSourceCommand([host.url, "--token-variable", "OKF_SOURCE_X"], {}, out),
      ).toBe(2);
    } finally {
      await host.close();
    }
  });
});
