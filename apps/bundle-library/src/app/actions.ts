"use server";

import { cookies } from "next/headers";
import { isLocale } from "@okfmono/okf-react/i18n";
import { LOCALE_COOKIE } from "../i18n/server";

/** Keeps the chosen language for a year; the page renders again in it. */
export async function setLocale(form: FormData): Promise<void> {
  const value = form.get("locale");
  if (!isLocale(value)) return;
  (await cookies()).set(LOCALE_COOKIE, value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
