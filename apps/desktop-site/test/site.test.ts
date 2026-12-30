import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "../src/main.ts";

const out = mkdtempSync(join(tmpdir(), "desktop-site-"));
const read = (path: string) => readFileSync(join(out, path), "utf8");

beforeAll(() =>
  build(out, {
    site: "https://site.example",
    viewer: "https://viewer.example/welcome",
    repository: "https://code.example",
    examples: "https://bundles.example",
  }),
);
afterAll(() => rmSync(out, { recursive: true, force: true }));

describe.each(["en", "de"])("the website in %s", (locale) => {
  it("shows a command for every system and serves its script", () => {
    const html = read(`${locale}/index.html`);
    expect(html).toContain("curl -fsSL https://site.example/install.sh | bash");
    expect(html).toContain("irm https://site.example/install.ps1 | iex");
    expect(html).toContain("curl -fsSL https://site.example/install-linux.sh | bash");
    for (const script of ["install.sh", "install.ps1", "install-linux.sh"])
      expect(existsSync(join(out, script))).toBe(true);
  });

  it("links to the welcome page of the viewer", () => {
    expect(read(`${locale}/index.html`)).toContain('href="https://viewer.example/welcome"');
  });

  it("holds every file it names", () => {
    const names = [
      ...read(`${locale}/index.html`).matchAll(/(?:src|href)="(\/[^"#?]*)[^"]*"/g),
    ].map((m) => m[1]!);
    expect(names.length).toBeGreaterThan(10);
    for (const name of names)
      expect(existsSync(join(out, name, name.endsWith("/") ? "index.html" : ""))).toBe(true);
  });
});

it("defines every token its style sheet uses", () => {
  const css = read("style.css");
  const used = new Set([...css.matchAll(/var\((--[a-z-]*okf[a-z-]*)/g)].map((m) => m[1]!));
  for (const token of used) expect(css).toContain(`${token}:`);
});

it("takes its fonts from its own files", () => {
  const fonts = [...read("style.css").matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]!);
  expect(fonts).toHaveLength(6);
  for (const font of fonts) expect(existsSync(join(out, font))).toBe(true);
});
