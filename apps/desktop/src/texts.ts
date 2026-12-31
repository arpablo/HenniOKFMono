import { app } from "electron";
import { texts as byLanguage } from "./language";
import type { Texts } from "./i18n/en";

/** The texts in the language of the system: German or English. */
export function texts(): Texts {
  return byLanguage(app.getLocale());
}
