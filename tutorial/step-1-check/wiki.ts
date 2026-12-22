import fs from "node:fs";
import path from "node:path";
import { readBundle } from "@okfmono/okf/bundle";
import { checkBundle } from "./src/check.ts";
import { listPages } from "./src/list.ts";

const USAGE = `Usage:
  node wiki.ts list <bundle>    the pages of a bundle
  node wiki.ts check <bundle>   what is wrong with a bundle`;

const [command, folder] = process.argv.slice(2);

if (!folder || !["list", "check"].includes(command)) {
  console.error(USAGE);
  process.exit(2);
}
if (!fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
  console.error(`${folder} is not a folder.`);
  process.exit(2);
}

const bundle = readBundle(folder, path.basename(path.resolve(folder)));

if (command === "list") {
  console.log(listPages(bundle));
} else {
  const { ok, text } = checkBundle(bundle);
  console.log(text);
  process.exitCode = ok ? 0 : 1;
}
