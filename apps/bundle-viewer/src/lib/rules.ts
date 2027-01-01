import type { RulesChoice } from "@okfmono/okf-index/rule-pages";
import { isDesktop } from "@okfmono/okf-next/instance";
import type { Config } from "./config";
import { DESKTOP_RULES } from "./desktop-rules";
import { sharedBundle } from "./shared-bundle";

/**
 * Which bundle holds the rules for the whole library, and which bundles are
 * left out of them, as the admin chose at `/settings/rules`. In the desktop
 * application it is the bundle the person loaded for its rules (`OKF_RULES`).
 */
const file = sharedBundle("rules.json");

export const readSharedRules = file.read;
export const setSharedRules = file.set;

/** The choice as the index asks for it. */
export function rulesChoice(config: Config): RulesChoice | null {
  if (isDesktop()) return config.rules ? DESKTOP_RULES : null;
  return file.choice(config);
}
