import { embeds } from "./checks/embeds.ts";
import { footnotes } from "./checks/footnotes.ts";
import { hazards } from "./checks/hazards.ts";
import { indexFiles } from "./checks/index-files.ts";
import { links } from "./checks/links.ts";
import { logFiles } from "./checks/log-files.ts";
import { maps } from "./checks/maps.ts";
import type { CheckModule } from "./checks/module.ts";
import { pathCase } from "./checks/path-case.ts";
import { rulePages } from "./checks/rule-pages.ts";
import { vocabulary } from "./checks/vocabulary.ts";

/**
 * The checks of the modules of rules with `at: "bundle"` that live in this
 * package, in the order in which they run. An application adds others with
 * `ReadOptions.modules`, such as that of the profile. What the reader finds
 * while it takes a page apart has no check of its own: it reports the codes
 * of the modules with `at: "reading"` itself.
 */
export const BUNDLE_CHECKS: readonly CheckModule[] = [
  pathCase,
  indexFiles,
  logFiles,
  footnotes,
  links,
  maps,
  hazards,
  vocabulary,
  rulePages,
  embeds,
];
