import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CollapsibleHazards } from "@okfmono/okf-react/collapsible-hazards";
import { ImageViewer } from "@okfmono/okf-react/image-viewer";
import { HeaderMenu } from "@okfmono/okf-react/header-menu";
import {
  GraphIcon,
  PaletteIcon,
  PluginIcon,
  TagIcon,
  TypeIcon,
} from "@okfmono/okf-react/icons";
import { can } from "@okfmono/okf-accounts/roles";
import {
  ACCOUNT_PATHS,
  COMMENTS_PATH,
  FAVORITES_PATH,
  STATUS_PATH,
  STYLE_PATHS,
  signInPath,
  styleScriptAddress,
} from "@okfmono/okf-next/paths";
import { currentPersonalStyle } from "@okfmono/okf-next/personal-style";
import { currentVisitor } from "@okfmono/okf-next/session";
import { appliedShellTexts } from "@okfmono/okf-styles/store";
import { DesktopHistory } from "../components/desktop-history";
import { HeaderSearch } from "../components/header-search";
import { LanguageSwitch } from "../components/language-switch";
import { LayoutImage } from "../components/layout-image";
import { getTexts } from "../i18n/server";
import { placeLayout } from "../lib/applied-layout";
import { extensionActive, featureActive } from "../lib/extensions";
import { ensureInstance } from "../lib/instance";
import { SETTINGS_PATH, VIEWER_PATH } from "../lib/addresses";
import { isDesktop } from "@okfmono/okf-next/instance";
import { loadLibrary } from "../lib/load";
import { scopeOptions } from "../lib/search-scope";
import { shellDefaults } from "../lib/shell";
import { CONNECT_PATH } from "../lib/connect-guide";
import { INSTALL_PATH } from "../lib/install-guide";
import { INSTALL_SECTION, WELCOME_PATH } from "../lib/welcome";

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
    // For a language model that gets only the address of the viewer.
    alternates: {
      types: {
        "text/markdown": [
          { url: "/llms.txt", title: "Orientation for language models" },
          { url: CONNECT_PATH, title: "Connect an AI agent to this viewer" },
          { url: INSTALL_PATH, title: "Install this viewer on your own computer" },
        ],
      },
    },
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

/** The frame of every page: header with the menu and the languages, the content, the footer. */
export default async function Layout({ children }: { children: ReactNode }) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  // A bundle or its folder may have a layout, which comes before the visitor's own choice.
  const place = await placeLayout();
  const shell = appliedShellTexts(
    await shellDefaults(locale),
    await currentPersonalStyle(),
    place,
  );
  // Who is signed in decides the items of the menu; the browser marks the current one.
  // A guest reads the comments and chooses a layout only when the admin allows it.
  const who = await currentVisitor();
  const admin = who?.role === "admin";
  const readsComments = can(who?.role ?? null, "readComments");
  const choosesStyle = can(who?.role ?? null, "chooseStyle");
  const loaded = await loadLibrary(locale);
  // On the desktop no one signs in: the gear leads to the features alone.
  const desktop = isDesktop();
  const brand = (
    <Link
      href="/"
      className="site-brand text-okf-ink max-md:inline-flex max-md:items-center max-md:text-base"
    >
      {/* The mark is decoration: the word names the link. */}
      <LayoutImage
        place="mark"
        width={28}
        height={28}
        className="site-brand__mark max-md:mr-1 max-md:size-6 max-md:shrink-0"
      />
      <span data-shell="title">{shell.title}</span>
    </Link>
  );
  return (
    // The script sets the style variant on `html` before the first paint; React
    // must not take its attributes for a mismatch.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script src={styleScriptAddress(place)} />
      </head>
      <body className="flex min-h-screen flex-col bg-okf-canvas text-okf-text antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-okf focus:bg-okf-canvas focus:px-3 focus:py-2"
        >
          {t.app.skip}
        </a>
        <header className="okf-shell-header sticky top-0 z-40 border-b">
          <div className="mx-auto flex max-w-okf-page items-center justify-between gap-1 px-2 py-2 md:gap-4 md:px-6 md:py-5">
            {desktop ? (
              // The window of the app has no bar of a browser with these arrows.
              <div className="flex min-w-0 items-center gap-1 md:gap-3">
                <DesktopHistory texts={{ back: t.app.back, forward: t.app.forward }} />
                {brand}
              </div>
            ) : (
              brand
            )}
            <div className="flex items-center gap-0 text-[15px] md:gap-6">
              {/* Wide, the magnifier stands before the gear (decision 98). */}
              <div className="md:order-1">
                <HeaderSearch
                  texts={{
                    title: t.app.search,
                    field: t.searchPage.field,
                    placeholder: t.searchPage.placeholder,
                  }}
                  options={loaded.state === "ready" ? scopeOptions(loaded.library) : null}
                  locale={locale}
                  t={t}
                />
              </div>
              <HeaderMenu
                items={[
                  {
                    title: t.app.explore,
                    items: [
                      { title: t.app.graph, href: "/graph", icon: <GraphIcon /> },
                      { title: t.app.tags, href: "/tags", icon: <TagIcon /> },
                      { title: t.app.types, href: "/types", icon: <TypeIcon /> },
                      ...(extensionActive("skills") && !desktop
                        ? [{ title: t.app.plugins, href: "/plugins", icon: <PluginIcon /> }]
                        : []),
                      // The own layout stands in the group, so that the bar keeps its width.
                      ...(choosesStyle
                        ? [
                            {
                              title: t.styles.title,
                              href: STYLE_PATHS.personal,
                              icon: <PaletteIcon />,
                            },
                          ]
                        : []),
                    ],
                  },
                  ...(who && can(who.role, "rate") && featureActive("ratings")
                    ? [{ title: t.ratings.favorites, href: FAVORITES_PATH }]
                    : []),
                  ...(readsComments
                    ? [{ title: t.commentList.title, href: COMMENTS_PATH }]
                    : []),
                ]}
                info={
                  desktop
                    ? { title: t.app.about, href: "/about" }
                    : { title: t.app.welcome, href: WELCOME_PATH }
                }
                settings={
                  desktop
                    ? { title: t.viewerSettings.title, href: VIEWER_PATH }
                    : admin
                      ? {
                          title: t.app.settings,
                          href: SETTINGS_PATH,
                          also: [ACCOUNT_PATHS.users, STATUS_PATH],
                        }
                      : null
                }
                account={
                  desktop
                    ? null
                    : who
                      ? { title: who.name, href: ACCOUNT_PATHS.account }
                      : {
                          title: t.accounts.signIn.submit,
                          href: signInPath(),
                          also: [ACCOUNT_PATHS.signIn],
                        }
                }
                comments={
                  readsComments
                    ? {
                        mode: t.comments.mode,
                        modeOn: t.comments.modeOn,
                        modeOff: t.comments.modeOff,
                      }
                    : null
                }
                labels={{
                  mainMenu: t.app.menu,
                  openMenu: t.app.openMenu,
                  closeMenu: t.app.closeMenu,
                }}
              />
              <div className="md:order-3">
                <LanguageSwitch locale={locale} t={t} />
              </div>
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
            <nav aria-label={t.app.footerMenu} className="flex gap-5">
              <Link href="/about" className="hover:text-okf-accent">
                {t.app.about}
              </Link>
              {!desktop && (
                <Link
                  href={`${WELCOME_PATH}#${INSTALL_SECTION}`}
                  className="hover:text-okf-accent"
                >
                  {t.app.install}
                </Link>
              )}
              {admin && (
                <Link href={STATUS_PATH} className="hover:text-okf-accent">
                  {t.accounts.status}
                </Link>
              )}
            </nav>
          </div>
        </footer>
        <ImageViewer t={{ reading: t.reading }} />
        <CollapsibleHazards />
      </body>
    </html>
  );
}
