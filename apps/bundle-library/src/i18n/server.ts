import { cookies, headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { type Locale, isLocale } from "@okfmono/okf-react/i18n";
import { de } from "./de";
import { type Texts, en } from "./en";

/** The cookie that keeps the language a reader chose. */
export const LOCALE_COOKIE = "okf-locale";

const TEXTS: Record<Locale, Texts> = { en, de };

/** The first language of `Accept-Language` the application knows, else English. */
export function localeOf(acceptLanguage: string | null): Locale {
  for (const part of (acceptLanguage ?? "").split(",")) {
    const tag = part.split(";")[0].trim().toLowerCase().split("-")[0];
    if (isLocale(tag)) return tag;
  }
  return "en";
}

/** The language of the request: the cookie, else the browser, else English. */
export async function getLocale(): Promise<Locale> {
  try {
    const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
    if (chosen && isLocale(chosen)) return chosen;
    return localeOf((await headers()).get("accept-language"));
  } catch (error) {
    // Next.js signals a dynamic page by throwing; that must go through.
    unstable_rethrow(error);
    return "en";
  }
}

/** The texts of a language. */
export function texts(locale: Locale): Texts {
  return TEXTS[locale];
}

export async function getTexts(): Promise<{ locale: Locale; t: Texts }> {
  const locale = await getLocale();
  return { locale, t: TEXTS[locale] };
}
