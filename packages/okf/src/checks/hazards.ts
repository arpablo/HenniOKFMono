import { readHazards } from "../hazards.ts";
import { hazardsRules } from "../rules/hazards.ts";
import { checkModule, reportAll } from "./module.ts";

/** Reads the hazards and checks them. */
export const hazards = checkModule(hazardsRules, ({ pages, files }, report) => {
  const read = readHazards(pages, files);
  reportAll(report, read.findings);
  return read.hazards;
});
