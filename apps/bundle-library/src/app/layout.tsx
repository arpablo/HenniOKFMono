import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ImageViewer } from "@okfmono/okf-react/image-viewer";
import { HeaderAccountMenu } from "@okfmono/okf-next/pages";
import { LanguageSwitch } from "../components/language-switch";
import { getTexts } from "../i18n/server";
import { ensureInstance } from "../lib/instance";
import { loadLibrary } from "../lib/load";
import { signOut } from "./account-actions";

import "./globals.css";

async function titleOf(): Promise<string> {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  return (loaded.state === "ready" && loaded.library.title) || t.app.title;
}

export async function generateMetadata(): Promise<Metadata> {
  const title = await titleOf();
  return { title: { default: title, template: `%s — ${title}` }, robots: { index: false } };
}

/** The frame of every page: header with the menu and the languages, the content, the footer. */
export default async function Layout({ children }: { children: ReactNode }) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  const title = await titleOf();
  return (
    <html lang={locale}>
      <body className="min-h-screen bg-okf-canvas text-okf-text antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-okf focus:bg-okf-canvas focus:px-3 focus:py-2"
        >
          {t.app.skip}
        </a>
        <header className="sticky top-0 z-40 border-b border-okf-line bg-okf-canvas/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link
              href="/"
              className="mr-auto font-okf-display text-lg font-semibold text-okf-ink hover:text-okf-accent md:mr-0"
            >
              {title}
            </Link>
            <nav
              aria-label={t.app.menu}
              className="order-last flex w-full flex-wrap items-center gap-4 md:order-none md:w-auto md:flex-1"
            >
              <form action="/search" role="search" className="flex items-center">
                <label className="sr-only" htmlFor="header-search">
                  {t.searchPage.field}
                </label>
                <input
                  id="header-search"
                  type="search"
                  name="q"
                  placeholder={t.app.search}
                  className="w-40 rounded-okf border border-okf-faint bg-okf-canvas px-3 py-1.5 text-sm text-okf-ink sm:w-56"
                />
              </form>
              <Link href="/graph" className="text-sm text-okf-ink hover:text-okf-accent">
                {t.app.graph}
              </Link>
              <Link href="/tags" className="text-sm text-okf-ink hover:text-okf-accent">
                {t.app.tags}
              </Link>
              <Link href="/about" className="text-sm text-okf-ink hover:text-okf-accent">
                {t.app.about}
              </Link>
            </nav>
            <div className="flex items-center gap-4 md:order-last">
              <HeaderAccountMenu signOut={signOut} t={t} />
              <LanguageSwitch locale={locale} t={t} />
            </div>
          </div>
        </header>
        <div id="content">{children}</div>
        <footer className="mt-16 border-t border-okf-line px-4 py-6 text-center text-sm text-okf-muted">
          {t.app.footer}
        </footer>
        <ImageViewer t={{ reading: t.reading }} />
      </body>
    </html>
  );
}
