import { sharedBundle } from "./shared-bundle";

/**
 * Which bundle holds the rules for the whole library, and which bundles are
 * left out of them, as the admin chose at `/settings/rules`.
 */
const file = sharedBundle("rules.json");

export const readSharedRules = file.read;
export const setSharedRules = file.set;
export const rulesChoice = file.choice;
