import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { zipFiles } from "@okfmono/okf-plugins/zip";
import type { SourceOptions } from "@okfmono/okf-sources/contract";
import {
  type SourceResult,
  bundleRootOf,
  cleanUpStorage,
  loadSource,
  statesOf,
} from "@okfmono/okf-sources/load";
import { parseFileList, parseServiceList } from "@okfmono/okf-sources/service-list";
import type { ServiceSource } from "@okfmono/okf-sources/source";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { type ServiceHost, sha256, startServiceHost } from "../../../test-support/service-host";

/** A web service as a source: what is fetched, what is kept, what is refused. */

const TOKEN = "only-for-tests";
const INDEX = '---\nokf_version: "0.3"\ntitle: Lamp\n---\n\n* [Care](care.md)\n';
const care = (text: string) => `---\ntype: Task\ntitle: Care\n---\n\n${text}\n`;

let host: ServiceHost;
let options: SourceOptions;
let source: ServiceSource;

beforeEach(async () => {
  host = await startServiceHost(TOKEN, zipFiles);
  options = { storage: tempDir("storage"), token: () => TOKEN };
  source = { id: "notes", kind: "service", url: host.url };
  host.bundles = {
    lamp: {
      files: { "index.md": INDEX, "care.md": care("Wipe it."), "img/über uns #1.png": "PNG" },
      changedAt: "2026-12-25T14:30:00Z",
    },
    desk: { format: "zip", files: { "index.md": "# Desk\n" } },
  };
});
afterEach(() => host.close());
afterAll(cleanUp);

const load = (more: Partial<SourceOptions> = {}, s = source) =>
  loadSource(s, 0, { ...options, ...more });
const read = (r: SourceResult, bundle: string, file: string) =>
  fs.readFileSync(path.join(r.bundles.find((b) => b.name === bundle)!.root, file), "utf8");
const names = (r: SourceResult) => r.bundles.map((b) => b.name);

describe("reading a web service", () => {
  it("fetches a directory and a zip file, each with its version", async () => {
    const r = await load();
    expect(r).toMatchObject({ error: null, findings: [], producer: "test-service/1.0" });
    expect(r.bundles.map((b) => b.directory)).toEqual(["notes/desk", "notes/lamp"]);
    expect(read(r, "lamp", "care.md")).toContain("Wipe it.");
    expect(read(r, "lamp", "img/über uns #1.png")).toBe("PNG");
    expect(read(r, "desk", "index.md")).toBe("# Desk\n");
    expect(r.bundles[1].changedAt).toBe("2026-12-25T14:30:00.000Z");
    expect(r.bundles[1].version).toMatch(/^[0-9a-f]{64}$/);
    for (const b of r.bundles) expect(bundleRootOf([source], options)(b)).toBe(b.root);
  });

  it("asks only for the list while it is the same", async () => {
    const first = await load();
    host.asked();
    const again = await load();
    expect(host.asked()).toEqual(["/okf/bundles"]);
    expect(again).toEqual(first);
  });

  it("fetches only the changed file of the changed bundle", async () => {
    const first = await load();
    host.asked();
    host.bundles.lamp.files["care.md"] = care("Polish it.");
    // An unchanged file under another name is no reason to fetch it either.
    host.bundles.lamp.files["img/new.png"] = "PNG";
    const next = await load();
    expect(host.asked()).toEqual([
      "/okf/bundles",
      "/okf/content/lamp/files",
      "/okf/content/lamp/care.md",
    ]);
    expect(next.version).not.toBe(first.version);
    expect(read(next, "lamp", "care.md")).toContain("Polish it.");
    expect(read(next, "lamp", "img/new.png")).toBe("PNG");
    expect(next.bundles[0]).toEqual(first.bundles[0]);
    // The state before stays until it is cleaned up.
    expect(read(first, "lamp", "care.md")).toContain("Wipe it.");
    cleanUpStorage(options.storage, statesOf([next]));
    expect(fs.existsSync(first.bundles[1].root)).toBe(false);
    expect(read(next, "desk", "index.md")).toBe("# Desk\n");
  });

  it("takes another order of the list for no change", async () => {
    const first = await load();
    host.bundles = { desk: host.bundles.desk, lamp: host.bundles.lamp };
    expect((await load()).version).toBe(first.version);
  });

  it("removes a bundle that left the list, and all with an empty list", async () => {
    await load();
    delete host.bundles.desk;
    expect(names(await load())).toEqual(["lamp"]);
    host.bundles = {};
    const none = await load();
    expect(none).toMatchObject({ bundles: [], error: null });
    expect(none.findings.map((f) => f.code)).toEqual(["source-empty"]);
  });

  it("goes by the version the service delivered", async () => {
    host.bundles = { lamp: { files: { "index.md": "# New\n" }, version: "1" } };
    host.answers["/okf/content/lamp/files"] = (_, response) =>
      response.writeHead(200, { "OKF-Bundle-Version": "2" }).end(
        JSON.stringify({
          files: [{ path: "index.md", size: 6, sha256: sha256("# New\n") }],
        }),
      );
    expect((await load()).bundles[0].version).toBe("2");
    host.bundles.lamp.version = "2";
    host.asked();
    await load();
    expect(host.asked()).toEqual(["/okf/bundles"]);
  });

  it("reads the files below a base", async () => {
    host.bundles = { lamp: { files: { "index.md": "# Lamp\n" }, version: "1" } };
    host.answers["/okf/content/lamp/files"] = (_, response) =>
      response.end(
        JSON.stringify({
          base: "/elsewhere",
          files: [{ path: "index.md", size: 7, sha256: sha256("# Lamp\n") }],
        }),
      );
    host.answers["/elsewhere/index.md"] = (_, response) => response.end("# Lamp\n");
    expect(read(await load(), "lamp", "index.md")).toBe("# Lamp\n");
  });
});

describe("a web service that fails", () => {
  it("keeps the last state while it is unreachable, refuses or answers nonsense", async () => {
    const first = await load();
    const kept = async (reason: string, more: Partial<SourceOptions> = {}) => {
      const r = await load(more);
      expect(r.error).toContain(reason);
      expect(r.findings.map((f) => f.code)).toEqual(["source-fetch"]);
      expect(r).toMatchObject({ version: first.version, bundles: first.bundles });
    };
    host.refuse(true);
    await kept("(401)");
    host.refuse(false);
    const answer = (status: number, body = "", headers = {}) => {
      host.answers["/okf/bundles"] = (_, response) =>
        response.writeHead(status, headers).end(body);
    };
    answer(503);
    await kept("503");
    answer(302, "", { location: "http://localhost:1/" });
    await kept("a redirect is not followed");
    answer(200, "<html>");
    await kept("not JSON");
    answer(200, '{"interface":2,"bundles":[]}');
    await kept('"interface": 1');
    answer(200, " ".repeat(200));
    await kept("larger than 100 bytes", { serviceLimits: { listBytes: 100 } });
    host.answers["/okf/bundles"] = () => {};
    await kept("time to fetch", { serviceLimits: { listTimeoutMs: 50 } });
    await kept("time to fetch", { timeoutMs: 50 });
    await host.close();
    await kept("not reachable");
    host = await startServiceHost(TOKEN, zipFiles);
  });

  it("keeps the last state of one bundle and takes the others", async () => {
    await load();
    host.bundles.lamp.files["care.md"] = care("Polish it.");
    host.bundles.desk.files["index.md"] = "# Writing desk\n";
    // The file changes between the list and the fetch.
    host.answers["/okf/content/lamp/care.md"] = (_, response) => response.end(care("Other."));
    const r = await load();
    expect(r.error).toMatch(/^The bundle lamp was not taken: The file care\.md is not the one/);
    expect(read(r, "lamp", "care.md")).toContain("Wipe it.");
    expect(read(r, "desk", "index.md")).toBe("# Writing desk\n");
    expect(fs.readdirSync(path.join(options.storage, "notes")).join()).not.toMatch(
      /new|download/,
    );
    // The list did not change since, and yet the bundle is tried again.
    host.answers = {};
    const next = await load();
    expect(next.error).toBeNull();
    expect(read(next, "lamp", "care.md")).toContain("Polish it.");
  });

  it("names a bundle that never arrived, without a finding that nothing is there", async () => {
    host.bundles = { lamp: { files: { "notes.txt": "x" } } };
    const r = await load();
    expect(r.bundles).toEqual([]);
    expect(r.error).toContain("holds no Markdown file");
    expect(r.findings.map((f) => f.code)).toEqual(["source-fetch"]);
  });

  it("holds the limits of a bundle and of the service", async () => {
    const small = { zipLimits: { entries: 2, bytes: 1000 } };
    expect((await load(small)).error).toContain("more than 2 files");
    const tight = { zipLimits: { entries: 20, bytes: 20 } };
    expect((await load(tight)).error).toContain("larger than 20 bytes");
    options.storage = tempDir("storage");
    host.bundles.lamp.files["care.md"] = care("x".repeat(500));
    const total = await load({ serviceLimits: { bytes: 300 } });
    expect(names(total)).toEqual(["desk"]);
    expect(total.error).toContain("The bundle lamp was not taken");
  });

  it("fetches anew after another address, whatever the versions say", async () => {
    host.bundles = { lamp: { files: { "index.md": "# One\n" }, version: "1" } };
    await load();
    const other = await startServiceHost(TOKEN, zipFiles);
    try {
      other.bundles = { lamp: { files: { "index.md": "# Two\n" }, version: "1" } };
      const moved = { ...source, url: other.url };
      // A failure keeps the last state, but not its version.
      other.answers["/okf/content/lamp/files"] = (_, response) => response.writeHead(500).end();
      expect(read(await load({}, moved), "lamp", "index.md")).toBe("# One\n");
      other.answers = {};
      expect(read(await load({}, moved), "lamp", "index.md")).toBe("# Two\n");
    } finally {
      await other.close();
    }
  });

  it("never names the token", async () => {
    const r = await load({ token: () => "wrong-secret" });
    expect(r.error).toContain("(401)");
    expect(JSON.stringify(await load({ token: () => "bad\nsecret" }))).not.toContain("secret");
    expect(JSON.stringify(r)).not.toContain("wrong-secret");
  });
});

describe("the lists of a web service", () => {
  const FROM = new URL("https://okf.example/a/bundles");
  const bundle = { id: "lamp", version: "1", format: "zip", url: "lamp.zip" };
  const list = (...bundles: unknown[]) =>
    parseServiceList(JSON.stringify({ interface: 1, more: 1, bundles }), FROM);

  it("resolves an address from the list and ignores what it does not know", () => {
    const { bundles, producer } = list({ ...bundle, extra: true, changedAt: "yesterday" });
    expect(bundles[0].url.href).toBe("https://okf.example/a/lamp.zip");
    expect(bundles[0].changedAt).toBeNull();
    expect(producer).toBeNull();
  });

  it("refuses a list that breaks a rule", () => {
    expect(() => list({ ...bundle, id: "Lamp" })).toThrow("needs an id");
    expect(() => list(bundle, bundle)).toThrow("more than once");
    expect(() => list({ ...bundle, version: 3 })).toThrow("needs a version");
    expect(() => list({ ...bundle, format: "tar" })).toThrow("needs a format");
    expect(() => list({ ...bundle, url: "" })).toThrow("no address");
    for (const url of [
      "https://other.example/x.zip",
      "//other.example/x.zip",
      "http://okf.example/x.zip",
      "https://okf.example:444/x.zip",
      "https://u:p@okf.example/x.zip",
      "file:///etc/passwd",
    ]) {
      expect(() => list({ ...bundle, url })).toThrow("another server");
    }
    const many = Array.from({ length: 101 }, (_, i) => ({ ...bundle, id: `b${i}` }));
    expect(() => list(...many)).toThrow("more than 100");
  });

  it("refuses files that lead out of the bundle or lack a size or hash", () => {
    const file = { path: "a.md", size: 1, sha256: "0".repeat(64) };
    const files = (...f: unknown[]) =>
      parseFileList(JSON.stringify({ files: f }), FROM, { entries: 3, bytes: 10 });
    for (const p of ["../a.md", "/a.md", "a//b", "a/./b", "a\\b", "", "a\0b", 7]) {
      expect(() => files({ ...file, path: p })).toThrow("needs a path");
    }
    expect(() => files(file, file)).toThrow("more than once");
    expect(() => files({ ...file, size: -1 })).toThrow("its size");
    expect(() => files({ ...file, size: 11 })).toThrow("larger than 10 bytes");
    expect(() => files({ ...file, sha256: "abc" })).toThrow("SHA-256");
    // A name that looks like an address stays a name.
    expect(files({ ...file, path: "http:/x?y.md" })[0].url.href).toBe(
      "https://okf.example/a/http%3A/x%3Fy.md",
    );
  });
});
