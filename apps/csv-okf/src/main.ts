/**
 * Turns a table in a CSV file into an OKF bundle; `README.md` describes it.
 *
 *   npm run csv -- serve --source <folder>
 *   npm run csv -- publish --source <folder> --target <repository> --path <folder>
 */

import "@okfmono/okf-producer/typescript";

const [{ runConverter }, { csv }] = await Promise.all([
  import("@okfmono/okf-producer/command"),
  import("./converter.ts"),
]);

process.exitCode = await runConverter(csv, process.argv.slice(2), {
  command: "npm run csv --",
});
