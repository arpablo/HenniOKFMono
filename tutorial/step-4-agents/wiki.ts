import fs from "node:fs";
import path from "node:path";
import { readBundle } from "@okfmono/okf/bundle";
import { serveAgents } from "./src/agents.ts";
import { checkBundle } from "./src/check.ts";
import { openLibrary, syncLibrary } from "./src/library.ts";
import { listPages } from "./src/list.ts";
import { searchPages } from "./src/search.ts";

const USAGE = `Usage:
  node wiki.ts list <bundle>      the pages of a bundle
  node wiki.ts check <bundle>     what is wrong with a bundle
  node wiki.ts sync               fetch the sources of wiki.json and index them
  node wiki.ts search <words>     find pages in all bundles
  node wiki.ts mcp [<folder>]     serve an agent; the folder holds wiki.json`;

/** Ends the command after a wrong call. */
function stop(message: string): never {
  console.error(message);
  process.exit(2);
}

function openBundle(folder: string | undefined) {
  if (!folder) stop(USAGE);
  if (!fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
    stop(`${folder} is not a folder.`);
  }
  return readBundle(folder, path.basename(path.resolve(folder)));
}

const [command, ...rest] = process.argv.slice(2);

switch (command) {
  case "list":
    console.log(listPages(openBundle(rest[0])));
    break;
  case "check": {
    const { ok, text } = checkBundle(openBundle(rest[0]));
    console.log(text);
    process.exitCode = ok ? 0 : 1;
    break;
  }
  case "sync":
    console.log(await syncLibrary());
    break;
  case "search":
    if (rest.length === 0) stop(USAGE);
    openLibrary();
    console.log(
      searchPages(rest.join(" ")) ?? stop("There is no index yet. Run: node wiki.ts sync"),
    );
    break;
  case "mcp":
    // An agent starts the command from anywhere, so the folder of the wiki is named here.
    process.chdir(rest[0] ?? import.meta.dirname);
    serveAgents();
    break;
  default:
    stop(USAGE);
}
