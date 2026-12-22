/**
 * The quick start of the OKF Viewer in a clone of the repository: starts
 * the development server on one path, given relative to the directory the
 * command is run in.
 *
 *   npm run viewer -- <path>
 *
 * The path may be
 *
 * - a library file (`*.json`): the full configuration with sources and
 *   folders, as `OKF_LIBRARY`;
 * - a directory with an `index.md` at its top: one bundle, which the
 *   start page opens;
 * - a directory whose subdirectories hold Markdown files: a folder of
 *   bundles, one per subdirectory;
 * - a zip file: one bundle.
 *
 * Without a path the library of the examples, `examples/library.json`, is
 * started. When the path differs from the one of the last start, the
 * library in the data directory is seeded anew and the old one kept as
 * `library.previous.json`. Without `OKF_SETUP_TOKEN` a token for the first
 * admin is made and printed. The port is 3382, or `PORT`. Settings that
 * last stand in `apps/bundle-viewer/.env.local`, one `NAME=value` per line;
 * a variable of the environment comes before them.
 */

/* global console, process */

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(APP, "../..");
const SETTINGS = path.join(APP, ".env.local");
if (fs.existsSync(SETTINGS)) process.loadEnvFile(SETTINGS);
const PORT = process.env.PORT || "3382";

const arg = process.argv[2];
if (arg === "--help" || arg === "-h") {
  console.log(
    "npm run viewer -- [<library.json> | <bundle> | <folder of bundles> | <bundle.zip>]",
  );
  process.exit(0);
}
// npm runs the script in the root of the repository; INIT_CWD is where it was called.
const target = arg
  ? path.resolve(process.env.INIT_CWD || process.cwd(), arg)
  : path.join(ROOT, "examples/library.json");
if (!fs.existsSync(target)) {
  console.error(`The path ${target} does not exist.`);
  process.exit(1);
}

const env = { ...process.env, PORT };
delete env.OKF_LIBRARY;
delete env.OKF_BUNDLE;
const isLibrary = fs.statSync(target).isFile() && /\.json$/i.test(target);
if (isLibrary) env.OKF_LIBRARY = target;
else env.OKF_BUNDLE = target;
if (!env.OKF_SETUP_TOKEN) {
  env.OKF_SETUP_TOKEN = crypto.randomBytes(18).toString("base64url");
  console.log(`Token for the first admin (OKF_SETUP_TOKEN): ${env.OKF_SETUP_TOKEN}`);
}
console.log(
  `OKF Viewer on http://localhost:${PORT} with ${isLibrary ? "the library" : "the path"} ${target}`,
);

const child = spawn("npx", ["next", "dev", "-p", PORT], {
  cwd: APP,
  env,
  stdio: "inherit",
  shell: process.platform === "win32",
});
child.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
