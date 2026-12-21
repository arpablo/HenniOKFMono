/**
 * Builds the desktop application for `electron .` and for packaging:
 *
 * 1. `next build` of `apps/bundle-viewer` (skipped with `--skip-next`);
 * 2. its standalone output, with `.next/static` and `public/`, copied to
 *    `build/server`, as `docker/Dockerfile` does for the image; the modules
 *    of the semantic search stay out (decision 2 of the concept);
 * 3. the main process and the host bundled with esbuild into `dist/`, and
 *    the MCP server over stdio into `build/server/mcp-stdio.cjs`.
 *
 *   node scripts/build.mjs [--skip-next]
 */

/* global console, process */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(DESKTOP, "../..");
const VIEWER = path.join(ROOT, "apps/bundle-viewer");
const STANDALONE = path.join(VIEWER, ".next/standalone");
const SERVER = path.join(DESKTOP, "build/server");

/** Modules of the standalone output that the desktop application leaves out. */
const LEFT_OUT = ["onnxruntime-node", "onnxruntime-common", "@huggingface"];

if (!process.argv.includes("--skip-next")) {
  console.log("Building the bundle viewer ...");
  execFileSync("npm", ["run", "build", "--workspace=apps/bundle-viewer"], {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
}
if (!fs.existsSync(path.join(STANDALONE, "apps/bundle-viewer/server.js"))) {
  console.error(`No standalone output in ${STANDALONE}; run without --skip-next.`);
  process.exit(1);
}

console.log("Copying the standalone output ...");
fs.rmSync(SERVER, { recursive: true, force: true });
fs.mkdirSync(SERVER, { recursive: true });
fs.cpSync(path.join(STANDALONE, "node_modules"), path.join(SERVER, "node_modules"), {
  recursive: true,
  verbatimSymlinks: false,
  dereference: true,
  filter: (source) => {
    const relative = path.relative(path.join(STANDALONE, "node_modules"), source);
    return !LEFT_OUT.some(
      (name) => relative === name || relative.startsWith(`${name}${path.sep}`),
    );
  },
});
// The tracing of Next.js keeps the binary of SQLite for the machine that built
// it; the app for the other architecture needs its own, so all of them go along.
const sqlite = path.join(SERVER, "node_modules/better-sqlite3");
for (const part of ["package.json", "lib", "prebuilds"]) {
  fs.cpSync(path.join(ROOT, "node_modules/better-sqlite3", part), path.join(sqlite, part), {
    recursive: true,
  });
}
const app = path.join(SERVER, "apps/bundle-viewer");
fs.mkdirSync(app, { recursive: true });
for (const file of ["server.js", "package.json"]) {
  fs.copyFileSync(path.join(STANDALONE, "apps/bundle-viewer", file), path.join(app, file));
}
fs.cpSync(path.join(STANDALONE, "apps/bundle-viewer/.next"), path.join(app, ".next"), {
  recursive: true,
  verbatimSymlinks: true,
});
keepLinksInside(path.join(app, ".next/node_modules"));
fs.cpSync(path.join(VIEWER, ".next/static"), path.join(app, ".next/static"), {
  recursive: true,
});
fs.cpSync(path.join(VIEWER, "public"), path.join(app, "public"), { recursive: true });

/**
 * Turbopack loads the external modules through links in `.next/node_modules`,
 * such as `better-sqlite3-<hash>` to `../../../../node_modules/better-sqlite3`.
 * They stay relative, so that they hold on every computer. A link to a module
 * that the app leaves out is removed.
 */
function keepLinksInside(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      keepLinksInside(file);
      continue;
    }
    if (!entry.isSymbolicLink()) continue;
    const target = fs.readlinkSync(file);
    const resolved = path.resolve(directory, target);
    if (path.isAbsolute(target) || !resolved.startsWith(SERVER + path.sep)) {
      console.error(`The link ${file} points outside the app: ${target}`);
      process.exit(1);
    }
    if (!fs.existsSync(resolved)) fs.rmSync(file);
  }
}

console.log("Bundling the main process and the host ...");
await build({
  entryPoints: { main: "src/main.ts", host: "src/host.ts", preload: "src/preload.ts" },
  absWorkingDir: DESKTOP,
  outdir: "dist",
  outExtension: { ".js": ".cjs" },
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node24",
  external: ["electron"],
  logLevel: "info",
});

console.log("Bundling the MCP server over stdio ...");
// It lies beside the modules of the standalone output, so that it finds the
// native module of SQLite there.
await build({
  entryPoints: { "mcp-stdio": "src/mcp-stdio.ts" },
  absWorkingDir: DESKTOP,
  outdir: SERVER,
  outExtension: { ".js": ".cjs" },
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node24",
  external: ["better-sqlite3"],
  logLevel: "info",
});
