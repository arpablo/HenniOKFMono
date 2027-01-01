import { rulePagesRules } from "../rules/rule-pages.ts";
import { checkRulePages } from "../rule-pages.ts";
import { checkModule, reportAll } from "./module.ts";

/** Checks the pages that state a rule; what they ask for is checked from the index. */
export const rulePages = checkModule(rulePagesRules, ({ pages }, report) =>
  reportAll(report, checkRulePages(pages)),
);
