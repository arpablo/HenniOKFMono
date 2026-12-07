import { LOCALES, type Locale } from "@okfmono/okf-react/i18n";
import { setLocale } from "../app/actions";
import type { Texts } from "../i18n/en";

/** The languages as buttons of one form, EN | DE; the current one is pressed. */
export function LanguageSwitch({ locale, t }: { locale: Locale; t: Texts }) {
  return (
    <form
      action={setLocale}
      role="group"
      aria-label={t.app.language}
      className="flex items-center text-sm"
    >
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && (
            <span aria-hidden className="px-1.5 text-okf-faint">
              |
            </span>
          )}
          <button
            type="submit"
            name="locale"
            value={l}
            lang={l}
            title={t.app.languages[l]}
            aria-pressed={l === locale}
            className={
              l === locale
                ? "font-semibold text-okf-accent"
                : "text-okf-muted transition-colors hover:text-okf-ink"
            }
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </form>
  );
}
