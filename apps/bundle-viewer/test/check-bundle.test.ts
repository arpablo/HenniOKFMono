import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { ZipFile } from "yazl";
import { checkBundles, checkReport } from "../src/lib/check-bundle";
import { cleanUp, makeBundle, tempDir, writeFiles } from "../../../test-support/helpers";

/** The check of a bundle without a viewer, `npm run check-bundle`. */

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const SCRIPT = path.join(ROOT, "apps/bundle-viewer/scripts/check-bundle.mjs");
const NOW = new Date("2026-06-15T12:00:00Z");
const page = (title: string, more = "") => `---\ntype: Note\ntitle: ${title}\n${more}---\n\n`;

/** Runs the command as npm does, from `cwd`. */
function run(cwd: string, ...args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ["--disable-warning=ExperimentalWarning", SCRIPT, ...args],
    { cwd: ROOT, encoding: "utf8", env: { ...process.env, INIT_CWD: cwd } },
  );
  return { status, stdout, stderr };
}

afterAll(cleanUp);

describe("checkBundles", () => {
  it("checks every bundle of a directory, also across them", async () => {
    const { bundles, problems } = await checkBundles(path.join(ROOT, "faulty-examples"), NOW);
    expect(problems).toEqual([]);
    expect(bundles.map((b) => b.bundle).sort()).toEqual([
      "faulty-okf",
      "faulty-okf-no-index",
      "faulty-scp",
      "faulty-scp-copy",
      "faulty-scp-root",
    ]);
    const byName = new Map(bundles.map((b) => [b.bundle, b]));
    expect(byName.get("faulty-okf")!.conformant).toBe(false);
    expect(byName.get("faulty-okf-no-index")!.conformant).toBe(true);
    // Only a comparison of two bundles finds this one.
    const codes = (name: string) => byName.get(name)!.findings.map((f) => f.code);
    expect(codes("faulty-scp-copy")).toContain("scp-revision-diverged");
  });

  it("names a page past its date of review, with the time given", async () => {
    const root = makeBundle({
      "index.md": "# One\n\n* [A](a.md)\n",
      "a.md": `${page("A", 'stale_after: "2026-06-01T00:00:00Z"\n')}Text.\n`,
    });
    const codes = async (now: Date) =>
      (await checkBundles(root, now)).bundles[0].findings.map((f) => f.code);
    expect(await codes(NOW)).toContain("stale");
    expect(await codes(new Date("2026-05-01T00:00:00Z"))).not.toContain("stale");
  });

  it("applies the rules a bundle states itself", async () => {
    const root = makeBundle({
      "index.md": "# One\n\n* [A](a.md)\n* [R](r.md)\n",
      "a.md": `${page("A")}Text.\n`,
      "r.md":
        "---\ntype: OKF-Rule\ntitle: No author\nx-okf-rule: { severity: error, for: { type: Note }, require: [{ field: author }] }\n---\n",
    });
    const checked = await checkBundles(root, NOW);
    expect(checked.bundles[0].conformant).toBe(true);
    expect(checkReport(checked)).toMatch(
      /1 error, [^]* error {3}a\.md {2}own:[^ ]+\/r {2}No author \(field: author\)/,
    );
  });

  it("applies the rules of another bundle, which is not checked itself", async () => {
    const dir = tempDir("shared");
    writeFiles(dir, {
      "books/one/index.md": "# One\n\n* [A](a.md)\n",
      "books/one/a.md": `${page("A")}Text.\n`,
      "books/rules/index.md": "# Rules\n\n* [R](r.md)\n",
      "books/rules/r.md":
        "---\ntype: OKF-Rule\ntitle: No author\nx-okf-rule: { severity: error, for: { type: Note }, require: [{ field: author }] }\n---\n",
    });
    const at = (name: string) => path.join(dir, "books", name);
    const own = async (target: string, rules?: string) =>
      (await checkBundles(target, NOW, rules)).bundles.map((b) => [
        b.bundle,
        b.conformant,
        b.findings.filter((f) => f.own).map((f) => f.code),
      ]);
    expect(await own(at("one"), at("rules"))).toEqual([["one", true, ["own:rules/r"]]]);
    // The choice is forgotten, and a bundle that is among those checked is taken once.
    expect(await own(at("one"))).toEqual([["one", true, []]]);
    expect(await own(path.join(dir, "books"), at("rules"))).toEqual([
      ["one", true, ["own:rules/r"]],
      ["rules", true, []],
    ]);
    await expect(checkBundles(at("one"), NOW, path.join(dir, "books"))).rejects.toThrow(
      "2 bundles",
    );
  });

  it("reads a zip file and leaves nothing behind", async () => {
    const zip = path.join(tempDir("zip"), "lamp.zip");
    const file = new ZipFile();
    file.addBuffer(Buffer.from("# Lamp\n\n* [A](a.md)\n"), "index.md");
    file.addBuffer(Buffer.from(`${page("A")}[Gone](gone.md)\n`), "a.md");
    file.end();
    const chunks: Buffer[] = [];
    for await (const chunk of file.outputStream) chunks.push(chunk as Buffer);
    fs.writeFileSync(zip, Buffer.concat(chunks));
    const left = () => fs.readdirSync(os.tmpdir()).filter((f) => f.startsWith("okf-check-"));
    const before = left();
    const checked = await checkBundles(zip, NOW);
    expect(checked.bundles.map((b) => [b.bundle, b.pages])).toEqual([["lamp", 2]]);
    expect(checkReport(checked)).toMatch(/^lamp: 2 pages, [^]*\n {2}\w+ +a\.md/);
    expect(left().filter((f) => !before.includes(f))).toEqual([]);
  });
});

describe("npm run check-bundle", () => {
  const dir = tempDir("command");
  writeFiles(dir, {
    "good/index.md": '---\nokf_version: "0.3"\n---\n\n# Good\n\n* [A](a.md)\n',
    // Without the version: a warning, no error.
    "warned/index.md": "# Warned\n\n* [A](a.md)\n",
    "warned/a.md": `${page("A")}Text.\n`,
    "good/a.md": `${page("A")}Text.\n`,
    "empty/note.txt": "No Markdown.\n",
    "broken.zip": "not a zip file",
  });

  it("ends with 0 for a clean bundle, relative to where it is called", () => {
    const { status, stdout, stderr } = run(dir, "good", "--fail-on", "warning");
    expect(stderr).toBe("");
    expect(stdout).toMatch(/^good: 2 pages, 0 errors, 0 warnings, 0 info/);
    expect(status).toBe(0);
  });

  it("ends with 1 at the severity asked for", () => {
    const faulty = path.join(ROOT, "faulty-examples");
    expect(run(faulty, "faulty-okf").status).toBe(1);
    expect(run(faulty, "faulty-okf", "--fail-on", "never").status).toBe(0);
    expect(run(dir, "warned").status).toBe(0);
    const strict = run(dir, "warned", "--fail-on", "warning", "--json");
    expect(strict.status).toBe(1);
    expect(JSON.parse(strict.stdout).bundles[0].bundle).toBe("warned");
  });

  it("ends with 2 when there is nothing to check", () => {
    for (const args of [
      [],
      ["nowhere"],
      ["empty"],
      ["broken.zip"],
      ["good", "--fail-on", "x"],
      ["good", "--rules", "nowhere"],
      ["good", "--rules", "empty"],
    ]) {
      expect(run(dir, ...args).status, args.join(" ")).toBe(2);
    }
  });
});
