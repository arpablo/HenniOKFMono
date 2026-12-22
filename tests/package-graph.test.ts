import fs from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * The packages follow `context/package-graph.md`: each imports exactly the
 * packages of the workspace its row in the table names, declares what it
 * imports in its `package.json`, and the graph has no cycle.
 */

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCOPE = "@okfmono/";

type Manifest = {
  name: string;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

/** The name of the package an import leads to, or null within the package and for Node. */
function packageOf(specifier: string): string | null {
  if (/^[./#]/.test(specifier) || specifier.startsWith("node:")) return null;
  const parts = specifier.split("/");
  const name = parts.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
  return builtinModules.includes(name) ? null : name;
}

/** Every package that the TypeScript files below `dir` import, types included. */
function importsBelow(dir: string): Set<string> {
  const found = new Set<string>();
  for (const file of fs.readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    if (!/\.tsx?$/.test(file)) continue;
    const text = fs.readFileSync(path.join(dir, file), "utf8");
    for (const { fileName } of ts.preProcessFile(text, true, true).importedFiles) {
      const name = packageOf(fileName);
      if (name) found.add(name);
    }
  }
  return found;
}

/** Modules of types alone, which `@types/mdast` and `@types/hast` at the root bring. */
const TYPES = new Set(["mdast", "hast"]);

const packages = new Map(
  fs.readdirSync(path.join(ROOT, "packages")).map((folder) => {
    const dir = path.join(ROOT, "packages", folder);
    const manifest = JSON.parse(
      fs.readFileSync(path.join(dir, "package.json"), "utf8"),
    ) as Manifest;
    const imports = importsBelow(path.join(dir, "src"));
    imports.delete(manifest.name);
    return [manifest.name, { manifest, imports }] as const;
  }),
);
const ofWorkspace = (names: Iterable<string>) =>
  [...names].filter((n) => n.startsWith(SCOPE)).sort();

/** The column "May import" of the table, by package. */
const table = new Map(
  fs
    .readFileSync(path.join(ROOT, "context/package-graph.md"), "utf8")
    .split("\n")
    .filter((line) => line.startsWith("| `@okfmono/"))
    .map((line) => {
      const [, name, may] = line.split("|");
      const names = (cell: string) => [...cell.matchAll(/`(@okfmono\/[a-z-]+)`/g)];
      return [names(name)[0][1], names(may).map((m) => m[1])] as const;
    }),
);

describe("the package graph", () => {
  it("has a row for every package", () => {
    expect([...table.keys()].sort()).toEqual([...packages.keys()].sort());
  });

  it.each([...packages.keys()])("%s imports what its row names", (name) => {
    expect(ofWorkspace(packages.get(name)!.imports)).toEqual([...table.get(name)!].sort());
  });

  it.each([...packages.keys()])("%s declares what it imports", (name) => {
    const { manifest, imports } = packages.get(name)!;
    const declared = { ...manifest.dependencies, ...manifest.peerDependencies };
    expect([...imports].filter((n) => !(n in declared) && !TYPES.has(n))).toEqual([]);
    // Of the workspace also the other way round: nothing is declared in vain.
    expect(ofWorkspace(Object.keys(declared)).filter((n) => !imports.has(n))).toEqual([]);
  });

  it("has no cycle", () => {
    const done = new Set<string>();
    const visit = (name: string, way: string[]) => {
      expect(way, "a cycle").not.toContain(name);
      if (done.has(name)) return;
      for (const next of ofWorkspace(packages.get(name)!.imports)) visit(next, [...way, name]);
      done.add(name);
    };
    for (const name of packages.keys()) visit(name, []);
    expect(done.size).toBe(packages.size);
  });
});
