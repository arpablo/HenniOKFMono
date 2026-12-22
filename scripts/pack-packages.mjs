/**
 * Builds packages of this repository and packs them for a project outside it:
 *
 *   npm run pack-packages            # the tarballs in dist/tarballs/
 *
 * Inside the repository the packages stay TypeScript source, which an
 * application compiles along. Node.js strips no types below `node_modules`,
 * so an installed package needs JavaScript. Every package is copied to
 * `dist/packages/<folder>/`, compiled there with its declarations and given
 * a `package.json` whose `exports` point at the result. The sources and
 * their `package.json` stay as they are.
 *
 * The packages keep `"private": true`: `npm pack` works with it, `npm
 * publish` refuses.
 */

/* global console, process, URL */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCOPE = "@okfmono/";
const TSC = path.join(ROOT, "node_modules/typescript/bin/tsc");

/** The packages that can be packed, each after those it depends on. */
export const PACKED = ["okf", "okf-scp", "okf-sources", "okf-index"];

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, value) =>
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);

/** Runs npm, which is a script of the shell on Windows. */
export function npm(args, cwd, stdio = "pipe") {
  return execFileSync("npm", args, {
    cwd,
    stdio,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
}

/** `./src/*.ts` becomes the JavaScript of the build with its declaration. */
function builtTarget(target) {
  const module = /^\.\/src\/(.+)\.tsx?$/.exec(target);
  if (!module) throw new Error(`No build is known for the export ${target}.`);
  return { types: `./dist/${module[1]}.d.ts`, default: `./dist/${module[1]}.js` };
}

/** The `package.json` of the packed package. */
function packedManifest(manifest) {
  const dependencies = Object.fromEntries(
    Object.entries(manifest.dependencies ?? {}).map(([name, range]) => {
      if (!name.startsWith(SCOPE)) return [name, range];
      // All packages of one state belong together, so the version is exact.
      return [
        name,
        readJson(path.join(ROOT, "packages", name.slice(9), "package.json")).version,
      ];
    }),
  );
  return {
    ...manifest,
    engines: readJson(path.join(ROOT, "package.json")).engines,
    files: ["dist", "NOTICE"],
    exports: Object.fromEntries(
      Object.entries(manifest.exports).map(([name, target]) => [name, builtTarget(target)]),
    ),
    dependencies,
  };
}

/** Builds and packs the packages below `out`; returns the paths of the tarballs. */
export function packPackages(out = path.join(ROOT, "dist")) {
  const stage = path.join(out, "packages");
  const tarballs = path.join(out, "tarballs");
  for (const dir of [stage, tarballs]) fs.rmSync(dir, { recursive: true, force: true });
  const linked = path.join(stage, "node_modules", SCOPE);
  for (const dir of [linked, tarballs]) fs.mkdirSync(dir, { recursive: true });

  return PACKED.map((folder) => {
    const from = path.join(ROOT, "packages", folder);
    const dir = path.join(stage, folder);
    fs.cpSync(path.join(from, "src"), path.join(dir, "src"), { recursive: true });
    fs.copyFileSync(path.join(from, "README.md"), path.join(dir, "README.md"));
    for (const file of ["LICENSE", "NOTICE"]) {
      fs.copyFileSync(path.join(ROOT, file), path.join(dir, file));
    }
    writeJson(path.join(dir, "package.json"), packedManifest(readJson(`${from}/package.json`)));
    writeJson(path.join(dir, "tsconfig.json"), {
      extends: path.join(ROOT, "tsconfig.json"),
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        noEmit: false,
        rewriteRelativeImportExtensions: true,
        declaration: true,
        sourceMap: true,
        inlineSources: true,
        rootDir: "src",
        outDir: "dist",
      },
      include: ["src"],
      exclude: [],
    });
    execFileSync(process.execPath, [TSC, "-p", dir], { stdio: "inherit" });
    // The packages after this one find its build here, before the workspace.
    fs.symlinkSync(dir, path.join(linked, folder), "junction");
    const [{ filename }] = JSON.parse(
      npm(["pack", "--json", "--pack-destination", tarballs], dir),
    );
    return path.join(tarballs, filename);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const file of packPackages()) console.log(path.relative(process.cwd(), file));
}
