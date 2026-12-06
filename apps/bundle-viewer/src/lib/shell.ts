import type { Locale } from "@okfmono/okf-react/i18n";
import type { ShellTexts } from "@okfmono/okf-styles/style";
import { texts } from "../i18n/server";
import { loadBundle } from "./load";

/**
 * The texts of the header and the footer without a custom style variant:
 * the title of the bundle and the footer of the labels. A custom variant
 * can replace both.
 */
export async function shellDefaults(locale: Locale): Promise<ShellTexts> {
  const loaded = await loadBundle();
  return {
    title: loaded.state === "ready" ? loaded.bundle.title : "OKF",
    footer: texts(locale).app.footer,
  };
}
