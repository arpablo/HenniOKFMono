import { attentionPages, attentionText } from "./src/attention.ts";
import { openLibrary, syncLibrary } from "./src/library.ts";

const USAGE = `Usage:
  node app.ts sync    read the bundles of sources.json
  node app.ts list    the pages that need attention, with the reasons`;

/** Ends the command with a message; 2 stands for a wrong call. */
function stop(message: string, code: number): never {
  console.error(message);
  process.exit(code);
}

const [command, ...rest] = process.argv.slice(2);
if (rest.length > 0) stop(USAGE, 2);

switch (command) {
  case "sync":
    try {
      console.log(await syncLibrary());
    } catch (error) {
      stop((error as Error).message, 1);
    }
    break;
  case "list": {
    openLibrary();
    const pages = attentionPages(new Date());
    if (!pages) stop("There is no list yet. Run: node app.ts sync", 2);
    console.log(attentionText(pages));
    break;
  }
  default:
    stop(USAGE, 2);
}
