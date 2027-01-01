/**
 * Checks bundles with the rules of the OKF Viewer, without starting it:
 *
 *   npm run check-bundle -- <path>                     # a bundle, a directory of bundles or a zip file
 *   npm run check-bundle -- <path> --fail-on warning   # error (the default), warning, info or never
 *   npm run check-bundle -- <path> --rules <bundle>    # with the rules of this bundle too
 *   npm run check-bundle -- <path> --json              # the findings as JSON
 *
 * A path is relative to the directory the command is run in. The command
 * ends with 0 when no finding is as grave as `--fail-on` says, with 1 when
 * one is, and with 2 when there is nothing to check or `--rules` names no bundle.
 */

/* global console, process */

import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE =
  "npm run check-bundle -- <bundle | folder of bundles | bundle.zip> [--rules <bundle>] [--fail-on error|warning|info|never] [--json]";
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
      rules: { type: "string" },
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
function pathOf(given) {
  const found = path.resolve(process.env.INIT_CWD || process.cwd(), given);
  if (!fs.existsSync(found)) stop(`The path ${found} does not exist.`);
  if (fs.statSync(found).isFile() && !/\.zip$/i.test(found)) {
    stop(`${found} is neither a directory nor a zip file.`);
  }
  return found;
}
const target = pathOf(positionals[0]);
const rules = values.rules === undefined ? undefined : pathOf(values.rules);

await import("@okfmono/okf-producer/typescript");
const { SharedRulesError, checkBundles, checkReport } =
  await import("../src/lib/check-bundle.ts");

const checked = await checkBundles(target, new Date(), rules).catch((error) => {
  if (!(error instanceof SharedRulesError)) throw error;
  return stop(`${rules} must hold exactly one bundle with rules (${error.message}).`);
});
console.log(values.json ? JSON.stringify(checked, null, 2) : checkReport(checked));
if (checked.bundles.length === 0) process.exitCode = 2;
else {
  const findings = [...checked.problems, ...checked.bundles.flatMap((b) => b.findings)];
  if (findings.some((f) => GRAVE[values["fail-on"]].includes(f.severity))) process.exitCode = 1;
}
