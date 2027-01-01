import type { RulesChoice } from "@okfmono/okf-index/rule-pages";
import type { ScopedBundle } from "@okfmono/okf-index/scope";
import { RULES_SOURCE } from "./one-bundle";

/**
 * The bundle the desktop application loads for its rules, beside the one it
 * shows (`OKF_RULES`). It is a source of the library like any other, and the
 * pages leave it out of their lists (`load.ts`). The MCP server of the
 * application reads this module too.
 */

/** Whether a bundle is the one that was loaded for its rules. */
export function isRulesBundle(bundle: Pick<ScopedBundle, "directory">): boolean {
  return bundle.directory === RULES_SOURCE;
}

/** Its rules count for the open bundle, although the lists leave it out. */
export const DESKTOP_RULES: RulesChoice = {
  shared: isRulesBundle,
  exempt: () => false,
  unseen: true,
};
