import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ImageViewer } from "@okfmono/okf-react/image-viewer";
import { SearchField } from "@okfmono/okf-react/search-field";
import { HeaderAccountMenu } from "@okfmono/okf-next/pages";
import { STYLE_PATHS } from "@okfmono/okf-next/paths";
import { appliedShellTexts } from "@okfmono/okf-styles/store";
import { LanguageSwitch } from "../components/language-switch";
import { getTexts } from "../i18n/server";
import { ensureInstance } from "../lib/instance";
import { FOLDERS_PATH, SOURCES_PATH } from "../lib/addresses";
import { loadLibrary } from "../lib/load";
import { shellDefaults } from "../lib/shell";

import "./globals.css";

async function titleOf(): Promise<string> {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  return (loaded.state === "ready" && loaded.library.title) || t.app.title;
}

export async function generateMetadata(): Promise<Metadata> {
  const title = await titleOf();
  return {
    title: { default: title, template: `%s — ${title}` },
    robots: { index: false },
    // The mark of the application, from `public/`.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icons/icon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
    },
  };
}

/** The muted links of the menu in the header. */
const MENU_LINK = "text-okf-muted transition-colors hover:text-okf-ink";

/** The frame of every page: header with the menu and the languages, the content, the footer. */
export default async function Layout({ children }: { children: ReactNode }) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  const shell = appliedShellTexts(await shellDefaults(locale));
  return (
    // The script sets the style variant on `html` before the first paint; React
    // must not take its attributes for a mismatch.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script src={STYLE_PATHS.script} />
      </head>
      <body className="flex min-h-screen flex-col bg-okf-canvas text-okf-text antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-okf focus:bg-okf-canvas focus:px-3 focus:py-2"
        >
          {t.app.skip}
        </a>
        <header className="okf-shell-header sticky top-0 z-40 border-b">
          <div className="mx-auto flex max-w-okf-page flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5">
            <Link href="/" className="site-brand text-okf-ink">
              {/* The mark is decoration: the word names the link. */}
              <img
                src="/icons/icon.svg"
                alt=""
                width={28}
                height={28}
                className="site-brand__mark"
              />
              <span data-shell="title">{shell.title}</span>
            </Link>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:gap-x-6">
              <SearchField
                action="/search"
                suggest="/api/search?suggest=1"
                label={t.searchPage.field}
                placeholder={t.app.search}
                t={t}
              />
              <nav aria-label={t.app.menu} className="flex items-center gap-x-6 text-[15px]">
                <Link href="/graph" className={MENU_LINK}>
                  {t.app.graph}
                </Link>
                <Link href="/tags" className={MENU_LINK}>
                  {t.app.tags}
                </Link>
                <Link href="/about" className={MENU_LINK}>
                  {t.app.about}
                </Link>
              </nav>
              {/* The link of the account fills its line in the panel; here it keeps its width. */}
              <div className="text-[15px]">
                <HeaderAccountMenu
                  adminLinks={[
                    { href: SOURCES_PATH, label: t.sourceSettings.title },
                    { href: FOLDERS_PATH, label: t.folderSettings.title },
                  ]}
                  t={t}
                />
              </div>
              <LanguageSwitch locale={locale} t={t} />
            </div>
          </div>
        </header>
        <div id="content" className="flex-1">
          {children}
        </div>
        <footer className="mt-24 border-t border-okf-line">
          <div className="mx-auto flex max-w-okf-page flex-col gap-3 px-6 py-8 font-okf-mono text-xs text-okf-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-okf-display text-sm font-semibold text-okf-ink">
                {shell.title}
              </span>
              <span aria-hidden className="px-2 text-okf-faint">
                ·
              </span>
              <span data-shell="footer">{shell.footer}</span>
            </p>
          </div>
        </footer>
        <ImageViewer t={{ reading: t.reading }} />
      </body>
    </html>
  );
}
