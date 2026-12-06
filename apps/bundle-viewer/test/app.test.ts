import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import yazl from "yazl";
import { getPage, listBundles, pageByRoute } from "@okfmono/okf-index/read";
import { pageHrefOf, mediaHrefOf } from "@okfmono/okf-index/config";
import { mediaAddress, pageAddress } from "../src/lib/addresses";
import { REFRESH_MS, currentBundle, readNow, resetBundle } from "../src/lib/bundle";
import { NotConfigured, readConfig } from "../src/lib/config";
import { localeOf } from "../src/i18n/server";
import { FIXTURES, cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";

/**
 * The application without a browser: its configuration, its addresses, the
 * language of a request, and how it reads its one bundle and builds the
 * index anew when the bundle changes.
 */

const env = { ...process.env };
afterEach(() => {
  process.env = { ...env };
  vi.restoreAllMocks();
  resetBundle();
});
afterAll(() => cleanUp());

describe("the configuration", () => {
  it("needs the path of the bundle", () => {
    expect(() => readConfig({})).toThrow(NotConfigured);
    expect(() => readConfig({ OKF_BUNDLE: "  " })).toThrow(NotConfigured);
  });

  it("takes a directory or a zip file, and a data directory", () => {
    const c = readConfig({ OKF_BUNDLE: "some/bundle", OKF_DATA: "/srv/data" });
    expect(c).toEqual({
      bundle: path.resolve("some/bundle"),
      kind: "directory",
      data: "/srv/data",
    });
    expect(readConfig({ OKF_BUNDLE: "/x/Bundle.ZIP" }).kind).toBe("zip");
    expect(readConfig({ OKF_BUNDLE: "/x/b" }).data).toBe(path.resolve(".data"));
  });
});

describe("the addresses", () => {
  it("name no bundle", () => {
    expect(pageAddress("")).toBe("/");
    expect(pageAddress("guide/set up", "a b")).toBe("/read/guide/set%20up#a%20b");
    expect(mediaAddress("images/a b.png", "v1")).toBe("/media/images/a%20b.png?v=v1");
  });
});

describe("the language of a request", () => {
  it("follows the browser among the known languages, else English", () => {
    expect(localeOf("de-DE,de;q=0.9,en;q=0.8")).toBe("de");
    expect(localeOf("fr-FR, en;q=0.5")).toBe("en");
    expect(localeOf("fr")).toBe("en");
    expect(localeOf(null)).toBe("en");
  });
});

/** A copy of a fixture bundle that a test may change. */
function copyOf(name: string): string {
  const target = path.join(tempDir("bundle-viewer"), name);
  fs.cpSync(path.join(FIXTURES, name), target, { recursive: true });
  return target;
}

describe("the one bundle", () => {
  it("is read on the first request and listed alone in the index", async () => {
    process.env.OKF_BUNDLE = copyOf("okf-acme-retail");
    process.env.OKF_DATA = tempDir("bundle-viewer-data");
    const state = await currentBundle();
    expect(state.bundle?.title).toBe("Acme Retail");
    expect(state.result?.state).toBeNull();
    expect(state.result?.error).toBeNull();
    expect(listBundles()).toHaveLength(1);
    expect(fs.existsSync(path.join(process.env.OKF_DATA, "index.sqlite"))).toBe(true);
    // The addresses of the index are those of the application.
    expect(pageHrefOf("okf-acme-retail", "metrics/revenue")).toBe("/read/metrics/revenue");
    expect(mediaHrefOf("okf-acme-retail", "a.png", "v")).toBe("/media/a.png?v=v");
  });

  it("is read again when it changed, not before the time is up", async () => {
    const dir = copyOf("okf-acme-retail");
    process.env.OKF_BUNDLE = dir;
    process.env.OKF_DATA = tempDir("bundle-viewer-data");
    const first = await currentBundle();
    const slug = first.bundle!.slug;
    writeFiles(dir, { "notes.md": "---\ntype: Note\ntitle: New note\n---\n\nText.\n" });
    // Within the time the old state stays.
    expect(await currentBundle()).toBe(first);
    expect(pageByRoute(slug, "notes")).toBeNull();
    // Afterwards the bundle is read again and the index built anew.
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now + REFRESH_MS + 1);
    const second = await currentBundle();
    expect(second.builtAt).not.toBeNull();
    expect(pageByRoute(slug, "notes")?.title).toBe("New note");
    // Unchanged, the index stays as it is.
    vi.spyOn(Date, "now").mockReturnValue(now + 2 * REFRESH_MS + 2);
    const third = await currentBundle();
    expect(third.builtAt).toBe(second.builtAt);
  });

  it("is read now on request, and the index built anew although nothing changed", async () => {
    process.env.OKF_BUNDLE = copyOf("okf-acme-retail");
    process.env.OKF_DATA = tempDir("bundle-viewer-data");
    const first = await currentBundle();
    expect(first.run).toMatchObject({ built: true, failure: null });
    const kept = vi.spyOn(Date, "now").mockReturnValue(Date.now() + REFRESH_MS + 1);
    const second = await currentBundle();
    expect(second.run?.built).toBe(false);
    kept.mockRestore();
    const third = await readNow();
    expect(third.run).toMatchObject({ built: true, failure: null });
    expect(third.run!.durationMs).toBeGreaterThanOrEqual(0);
    expect(third.bundle?.title).toBe("Acme Retail");
  });

  it("can be a zip file", async () => {
    const dir = tempDir("bundle-viewer-zip");
    const file = path.join(dir, "lamp.zip");
    const zip = new yazl.ZipFile();
    zip.addBuffer(
      Buffer.from('---\nokf_version: "0.3"\ntitle: Lamp\n---\n\n* [Care](care.md)\n'),
      "index.md",
    );
    zip.addBuffer(Buffer.from("---\ntype: Task\ntitle: Care\n---\n\nWipe it.\n"), "care.md");
    zip.end();
    await new Promise<void>((resolve, reject) =>
      zip.outputStream
        .pipe(fs.createWriteStream(file))
        .on("close", resolve)
        .on("error", reject),
    );
    process.env.OKF_BUNDLE = file;
    process.env.OKF_DATA = path.join(dir, "data");
    const state = await currentBundle();
    expect(state.bundle?.title).toBe("Lamp");
    const care = pageByRoute(state.bundle!.slug, "care")!;
    expect(getPage(state.bundle!.slug, care.pageId)?.title).toBe("Care");
  });

  it("that is missing gives no bundle and a finding", async () => {
    process.env.OKF_BUNDLE = path.join(tempDir("bundle-viewer-none"), "missing");
    process.env.OKF_DATA = tempDir("bundle-viewer-data");
    const state = await currentBundle();
    expect(state.bundle).toBeNull();
    expect(state.result?.error).toMatch(/does not exist/);
    expect(state.findings.map((f) => f.code)).toContain("source-fetch");
  });

  it("without configuration throws", async () => {
    delete process.env.OKF_BUNDLE;
    await expect(currentBundle()).rejects.toThrow(NotConfigured);
  });
});
