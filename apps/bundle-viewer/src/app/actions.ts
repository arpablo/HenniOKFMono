"use server";

import { cookies } from "next/headers";
import { isEmbedView } from "@okfmono/okf-react/embed-frame";
import { isLocale } from "@okfmono/okf-react/i18n";
import { EMBED_VIEW_COOKIE } from "../lib/embed-view";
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

/** Keeps the view of the embeds a reader chose for a year; the page renders again in it. */
export async function setEmbedView(form: FormData): Promise<void> {
  const value = form.get("view");
  if (!isEmbedView(value)) return;
  (await cookies()).set(EMBED_VIEW_COOKIE, value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
