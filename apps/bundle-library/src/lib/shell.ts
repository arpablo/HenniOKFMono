import type { Locale } from "@okfmono/okf-react/i18n";
import type { ShellTexts } from "@okfmono/okf-styles/style";
import { texts } from "../i18n/server";
import { loadLibrary } from "./load";

/**
 * The texts of the header and the footer without a custom style variant:
 * the title of the library and the footer of the labels. A custom variant
 * can replace both.
 */
export async function shellDefaults(locale: Locale): Promise<ShellTexts> {
  const t = texts(locale);
  const loaded = await loadLibrary(locale);
  return {
    title: (loaded.state === "ready" && loaded.library.title) || t.app.title,
    footer: t.app.footer,
  };
}
