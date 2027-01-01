import { vocabularyRules } from "../rules/vocabulary.ts";
import { checkDefinitions } from "../vocabulary.ts";
import { checkModule, reportAll } from "./module.ts";

/** Checks the definitions of types and tags. */
export const vocabulary = checkModule(vocabularyRules, ({ pages }, report) =>
  reportAll(report, checkDefinitions(pages)),
);
