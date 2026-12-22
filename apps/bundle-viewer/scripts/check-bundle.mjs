/**
 * Checks bundles with the rules of the OKF Viewer, without starting it:
 *
 *   npm run check-bundle -- <path>                     # a bundle, a directory of bundles or a zip file
 *   npm run check-bundle -- <path> --fail-on warning   # error (the default), warning, info or never
 *   npm run check-bundle -- <path> --json              # the findings as JSON
 *
 * The path is relative to the directory the command is run in. The command
 * ends with 0 when no finding is as grave as `--fail-on` says, with 1 when
 * one is, and with 2 when there is nothing to check.
 */

/* global console, process */

import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE =
  "npm run check-bundle -- <bundle | folder of bundles | bundle.zip> [--fail-on error|warning|info|never] [--json]";
const GRAVE = {
  error: ["error"],
  warning: ["error", "warning"],
  info: ["error", "warning", "info"],
  never: [],
};

function stop(message) {
  console.error(message);
  process.exit(2);
}

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      "fail-on": { type: "string", default: "error" },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
} catch (error) {
  stop(`${error.message}\n${USAGE}`);
}
const { values, positionals } = args;
if (values.help) {
  console.log(USAGE);
  process.exit(0);
}
if (positionals.length !== 1 || !Object.hasOwn(GRAVE, values["fail-on"])) stop(USAGE);
// npm runs the script in the root of the repository; INIT_CWD is where it was called.
const target = path.resolve(process.env.INIT_CWD || process.cwd(), positionals[0]);
if (!fs.existsSync(target)) stop(`The path ${target} does not exist.`);
if (fs.statSync(target).isFile() && !/\.zip$/i.test(target)) {
  stop(`${target} is neither a directory nor a zip file.`);
}
if (!registerHooks || !process.features.typescript) {
  stop(`This command needs Node.js 22.18 or newer; this is ${process.version}.`);
}

// Node.js strips the types itself; the packages import their files without an extension.
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (!specifier.startsWith(".") || error.code !== "ERR_MODULE_NOT_FOUND") throw error;
      return next(`${specifier}.ts`, context);
    }
  },
});
const { checkBundles, checkReport } = await import("../src/lib/check-bundle.ts");

const checked = await checkBundles(target);
console.log(values.json ? JSON.stringify(checked, null, 2) : checkReport(checked));
if (checked.bundles.length === 0) process.exitCode = 2;
else {
  const findings = [...checked.problems, ...checked.bundles.flatMap((b) => b.findings)];
  if (findings.some((f) => GRAVE[values["fail-on"]].includes(f.severity))) process.exitCode = 1;
}
