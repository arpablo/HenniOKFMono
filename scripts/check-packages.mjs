/**
 * Uses the packed packages as a stranger would:
 *
 *   npm run check-packages
 *
 * It packs them, installs the tarballs in a new project outside the
 * repository, runs `test-support/consumer/consumer.ts` there with plain
 * Node.js, and lets TypeScript check that file and the example of every
 * README. It needs the npm registry for the outside dependencies.
 */

/* global console, process, URL */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PACKED, npm, packPackages } from "./pack-packages.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const project = fs.mkdtempSync(path.join(os.tmpdir(), "okf-consumer-"));

try {
  const tarballs = packPackages();
  const { devDependencies } = JSON.parse(fs.readFileSync(`${ROOT}/package.json`, "utf8"));
  const tools = ["typescript", "@types/node"].map((name) => `${name}@${devDependencies[name]}`);
  fs.writeFileSync(
    path.join(project, "package.json"),
    JSON.stringify({ name: "consumer", private: true, type: "module" }),
  );
  npm(["install", "--no-audit", "--no-fund", ...tarballs, ...tools], project, "inherit");

  const files = ["consumer.ts"];
  fs.copyFileSync(`${ROOT}/test-support/consumer/consumer.ts`, `${project}/consumer.ts`);
  for (const folder of PACKED) {
    const readme = fs.readFileSync(`${ROOT}/packages/${folder}/README.md`, "utf8");
    const example = /^```ts\r?\n([\s\S]*?)^```/m.exec(readme);
    if (!example) throw new Error(`The README of ${folder} has no example.`);
    files.push(`${folder}.ts`);
    fs.writeFileSync(path.join(project, `${folder}.ts`), example[1]);
  }
  const node = (...args) =>
    execFileSync(process.execPath, args, { cwd: project, stdio: "inherit" });
  // Without `skipLibCheck`, so that the declarations of the packages are checked too.
  const strict = ["--noEmit", "--strict", "--target", "es2022", "--types", "node"];
  const tsc = path.join("node_modules", "typescript", "bin", "tsc");
  for (const [module, resolution] of [
    ["nodenext", "nodenext"],
    ["esnext", "bundler"],
  ]) {
    node(tsc, ...strict, "--module", module, "--moduleResolution", resolution, ...files);
  }
  node("--disable-warning=ExperimentalWarning", "consumer.ts", ROOT);
  console.log(`${PACKED.length} packages work outside the repository.`);
} finally {
  fs.rmSync(project, { recursive: true, force: true });
}
