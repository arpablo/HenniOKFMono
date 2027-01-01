import { readEmbeds } from "../embeds.ts";
import { embedsRules } from "../rules/embeds.ts";
import { checkModule, reportAll } from "./module.ts";

/** Reads the embeds and checks them. */
export const embeds = checkModule(embedsRules, ({ pages, files }, report) => {
  const read = readEmbeds(pages, files);
  reportAll(report, read.findings);
  return read.embeds;
});
