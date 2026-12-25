/**
 * Turns a vault of Obsidian into an OKF bundle; `README.md` describes it.
 *
 *   npm run obsidian -- serve --source <vault>
 *   npm run obsidian -- publish --source <vault> --target <repository> --path <folder>
 *   npm run obsidian -- ids --source <vault> [--write]
 */

import "@okfmono/okf-producer/typescript";

const [{ runConverter }, { obsidian }, { IDS_USAGE, idsCommand }] = await Promise.all([
  import("@okfmono/okf-producer/command"),
  import("./converter.ts"),
  import("./ids.ts"),
]);

const argv = process.argv.slice(2);
if (argv[0] === "ids") {
  const cwd = process.env.INIT_CWD || process.cwd();
  process.exitCode = await idsCommand(argv.slice(1), { cwd });
} else {
  process.exitCode = await runConverter(obsidian, argv, { command: "npm run obsidian --" });
  if (argv.includes("--help") || argv.includes("-h")) console.log(`\n${IDS_USAGE}`);
}
