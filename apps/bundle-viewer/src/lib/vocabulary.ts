import { sharedBundle } from "./shared-bundle";

/**
 * Which bundle holds the shared vocabulary of the library, and which bundles
 * are left out of it, as the admin chose at `/settings/vocabulary`.
 */
const file = sharedBundle("vocabulary.json");

export const readSharedVocabulary = file.read;
export const setSharedVocabulary = file.set;
export const vocabularyChoice = file.choice;
