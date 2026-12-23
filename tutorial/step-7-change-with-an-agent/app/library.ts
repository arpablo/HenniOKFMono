import { openLibrary } from "../src/library.ts";

// Every page imports the index from here, so it is configured before the first query.
openLibrary();

export * from "@okfmono/okf-index/read";
export * from "@okfmono/okf-index/view";
export { attentionPages, countSentence } from "../src/attention.ts";
