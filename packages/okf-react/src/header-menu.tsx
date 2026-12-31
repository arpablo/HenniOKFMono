"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { setCommentMode, useCommentMode } from "./comment-mode-state";

/**
 * The menu of a header. Wide, its entries stand in the row of the header
 * itself (the bar has no box of its own), so that the header can place a
 * sibling with the order 1 between the info sign and the gear: the items, the info sign,
 * the gear of the settings and the account; narrow, behind a button that
 * opens the same as a list below the header. Links may be gathered in a
 * group: wide, a button opens them as a small list below it; narrow, they
 * stand under the name of the group. It never disappears
 * completely: a menu is a way out of the page, not decoration. What the
 * visitor may see the server decides; the browser marks the current page.
 */

/** The gear: the way to the settings. */
function Gear() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

/** The info sign: the way to the page about the application. */
function Info() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

/** The speech bubble: the switch of the comment mode. */
function Bubble() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

/** The words of the speech bubble. */
export type CommentSwitchLabels = { mode: string; modeOn: string; modeOff: string };

export type MenuLink = {
  title: string;
  href: string;
  /** Further addresses on which the link counts as current, such as the pages behind the gear. */
  also?: readonly string[];
  /** An icon before the title, in a group; decoration, hidden from assistive technology. */
  icon?: ReactNode;
};

/** Links under one name, such as "Explore" for graph, tags and types. */
export type MenuGroup = { title: string; items: readonly MenuLink[] };

export type MenuItem = MenuLink | MenuGroup;

const isGroup = (item: MenuItem): item is MenuGroup => "items" in item;

export type HeaderMenuLabels = { mainMenu: string; openMenu: string; closeMenu: string };

const NORMAL = "text-okf-muted transition-colors hover:text-okf-ink";
const ACTIVE = "font-medium text-okf-ink";

export function HeaderMenu({
  items,
  info,
  settings = null,
  account = null,
  comments = null,
  labels,
}: {
  items: readonly MenuItem[];
  /** The info sign. */
  info: MenuLink;
  /** The gear, for whoever may change the settings; null, no gear. */
  settings?: MenuLink | null;
  /** "Sign in", or the name of the account with the way to it; null, none. */
  account?: MenuLink | null;
  /** The speech bubble of the comment mode, for whoever may comment; null, none. */
  comments?: CommentSwitchLabels | null;
  labels: HeaderMenuLabels;
}) {
  const path = usePathname();
  // Remembered is the page on which the list was opened. After navigating
  // the page no longer matches, and it is closed by itself.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const close = () => setOpenOn(null);

  const at = (href: string) =>
    href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
  const isActive = (link: MenuLink) => at(link.href) || (link.also ?? []).some(at);
  const infoActive = isActive(info);
  const settingsActive = settings ? isActive(settings) : false;
  const accountActive = account ? isActive(account) : false;
  const commenting = useCommentMode();
  const groupActive = (g: MenuGroup) => g.items.some(isActive);

  return (
    <>
      <nav
        aria-label={labels.mainMenu}
        className="hidden items-center gap-x-6 text-[15px] md:contents"
      >
        {items.map((p) =>
          isGroup(p) ? (
            <GroupMenu key={p.title} group={p} active={groupActive(p)} isActive={isActive} />
          ) : (
            <Link
              key={p.href}
              href={p.href}
              aria-current={isActive(p) ? "page" : undefined}
              className={isActive(p) ? ACTIVE : NORMAL}
            >
              {p.title}
            </Link>
          ),
        )}
        <Link
          href={info.href}
          aria-label={info.title}
          title={info.title}
          aria-current={infoActive ? "page" : undefined}
          className={infoActive ? "text-okf-ink" : NORMAL}
        >
          <Info />
        </Link>
        {comments && (
          <button
            type="button"
            onClick={() => setCommentMode(!commenting)}
            aria-pressed={commenting}
            aria-label={comments.mode}
            title={commenting ? comments.modeOff : comments.modeOn}
            className={commenting ? "text-okf-ink" : NORMAL}
          >
            <Bubble />
          </button>
        )}
        {settings && (
          <Link
            href={settings.href}
            aria-label={settings.title}
            title={settings.title}
            aria-current={settingsActive ? "page" : undefined}
            className={`md:order-2 ${settingsActive ? "text-okf-ink" : NORMAL}`}
          >
            <Gear />
          </Link>
        )}
        {account && (
          <Link
            href={account.href}
            aria-current={accountActive ? "page" : undefined}
            className={`md:order-2 ${accountActive ? ACTIVE : NORMAL}`}
          >
            {account.title}
          </Link>
        )}
      </nav>

      <button
        type="button"
        onClick={() => setOpenOn(open ? null : path)}
        aria-label={open ? labels.closeMenu : labels.openMenu}
        aria-expanded={open}
        aria-controls="menu-narrow"
        className={`${NORMAL} grid size-11 place-items-center md:hidden`}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          {open ? (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          ) : (
            <>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </>
          )}
        </svg>
      </button>

      {open && (
        <nav
          id="menu-narrow"
          aria-label={labels.mainMenu}
          className="okf-menu-panel absolute top-full right-0 left-0 z-50 border-b border-okf-line bg-okf-canvas shadow-lg md:hidden"
        >
          <ul className="mx-auto flex max-w-okf-page flex-col px-6 py-2 text-base">
            {items.map((p) =>
              isGroup(p) ? (
                <li key={p.title} className="okf-menu-group">
                  <p
                    className="okf-menu-group__title"
                    id={`menu-group-${p.title.replace(/\W+/g, "-")}`}
                  >
                    {p.title}
                  </p>
                  <ul aria-labelledby={`menu-group-${p.title.replace(/\W+/g, "-")}`}>
                    {p.items.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={close}
                          aria-current={isActive(l) ? "page" : undefined}
                          className={`flex items-center gap-2 py-2.5 ${isActive(l) ? ACTIVE : NORMAL}`}
                        >
                          {l.icon}
                          {l.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    onClick={close}
                    aria-current={isActive(p) ? "page" : undefined}
                    className={`block py-3 ${isActive(p) ? ACTIVE : NORMAL}`}
                  >
                    {p.title}
                  </Link>
                </li>
              ),
            )}
            <li>
              <Link
                href={info.href}
                onClick={close}
                aria-current={infoActive ? "page" : undefined}
                className={`flex items-center gap-2 py-3 ${infoActive ? ACTIVE : NORMAL}`}
              >
                <Info />
                {info.title}
              </Link>
            </li>
            {comments && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setCommentMode(!commenting);
                    close();
                  }}
                  aria-pressed={commenting}
                  className={`flex w-full items-center gap-2 py-3 ${commenting ? ACTIVE : NORMAL}`}
                >
                  <Bubble />
                  {comments.mode}
                </button>
              </li>
            )}
            {settings && (
              <li>
                <Link
                  href={settings.href}
                  onClick={close}
                  aria-current={settingsActive ? "page" : undefined}
                  className={`flex items-center gap-2 py-3 ${settingsActive ? ACTIVE : NORMAL}`}
                >
                  <Gear />
                  {settings.title}
                </Link>
              </li>
            )}
            {account && (
              <li>
                <Link
                  href={account.href}
                  onClick={close}
                  aria-current={accountActive ? "page" : undefined}
                  className={`block py-3 ${accountActive ? ACTIVE : NORMAL}`}
                >
                  {account.title}
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </>
  );
}

/**
 * A group in the wide bar: a button with the name of the group that opens
 * its links as a small list below it. It closes on a choice, on Escape, on a
 * click elsewhere and after navigating.
 */
function GroupMenu({
  group,
  active,
  isActive,
}: {
  group: MenuGroup;
  active: boolean;
  isActive: (link: MenuLink) => boolean;
}) {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = `menu-group-${group.title.replace(/\W+/g, "-")}-list`;

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpenOn(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="okf-menu-group-bar">
      <button
        ref={button}
        type="button"
        onClick={() => setOpenOn(open ? null : path)}
        aria-expanded={open}
        aria-controls={id}
        className={`inline-flex items-center gap-1 ${active ? ACTIVE : NORMAL}`}
      >
        {group.title}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={open ? "rotate-180 transition-transform" : "transition-transform"}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <ul id={id} className="okf-menu-group-bar__list">
          {group.items.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpenOn(null)}
                aria-current={isActive(l) ? "page" : undefined}
                className={`okf-menu-group-bar__link${isActive(l) ? " okf-menu-group-bar__link--active" : ""}`}
              >
                {l.icon}
                {l.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
