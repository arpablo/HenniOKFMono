import { de } from "./i18n/de";
import { type Texts, en } from "./i18n/en";

/** The texts for the preload script, which has no `app`: by the language of the page. */
export function texts(language: string): Texts {
  return language.toLowerCase().startsWith("de") ? de : en;
}
