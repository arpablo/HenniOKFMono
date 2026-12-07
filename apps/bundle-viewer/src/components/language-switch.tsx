import { LOCALES, type Locale } from "@okfmono/okf-react/i18n";
import { setLocale } from "../app/actions";
import type { Texts } from "../i18n/en";

/** The languages as buttons of one form; the current one is pressed. */
export function LanguageSwitch({ locale, t }: { locale: Locale; t: Texts }) {
  return (
    <form action={setLocale} className="flex items-center gap-1 text-sm">
      <span className="sr-only">{t.app.language}</span>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="submit"
          name="locale"
          value={l}
          lang={l}
          aria-pressed={l === locale}
          className="rounded-okf-sm px-2 py-1 text-okf-muted hover:text-okf-accent aria-pressed:bg-okf-accent-soft aria-pressed:text-okf-accent"
        >
          {t.app.languages[l]}
        </button>
      ))}
    </form>
  );
}
