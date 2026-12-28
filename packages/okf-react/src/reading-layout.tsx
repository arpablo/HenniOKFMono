"use client";

import Link from "next/link";
import { HomeIcon } from "./icons";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { TocEntryView, TocGroupView, TocSectionView } from "@okfmono/okf-index/view";
import {
  PagePanel,
  PagePanelButton,
  type PagePanelLabels,
  usePagePanelDocked,
} from "./page-panel";

/**
 * The reading view of a bundle: the table of contents on the left, the page
 * beside it, and with `panel` the panel of the page on the right
 * (`page-panel.tsx`), opened from the head of the page or the reading bar,
 * pinned as a third column on the widest screens. On wide screens the contents fold to a narrow strip and give
 * their width to the page; on narrow ones they come as a drawer from the
 * left, opened from a reading bar that stays below the header.
 *
 * Moving to the next page mounts the view anew, so the state of the column
 * would be lost. The module outlives the navigation and keeps it, so that the
 * column stands right in the first render instead of folding visibly; the
 * browser storage carries it over a reload.
 */
let tocCollapsed = false;
/** How far the contents were scrolled, and in which bundle; kept over the navigation too. */
let tocScroll: { bundle: string; top: number } | null = null;

// On the server there is no layout; useLayoutEffect would warn there.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function isGroup(x: TocEntryView | TocGroupView): x is TocGroupView {
  return "entries" in x;
}

function hasActive(entries: (TocEntryView | TocGroupView)[]): boolean {
  return entries.some((x) => (isGroup(x) ? hasActive(x.entries) : x.active));
}

/** The address of the current page in the contents, with the map it is read in. */
function activeHref(entries: (TocEntryView | TocGroupView)[]): string | null {
  for (const x of entries) {
    const href = isGroup(x) ? activeHref(x.entries) : x.active ? x.href : null;
    if (href) return href;
  }
  return null;
}

/**
 * Scrolls the contents in `box` so that the current page is in view, in the
 * middle when it was not. Only the box moves, never the window.
 */
function revealCurrent(box: HTMLElement) {
  const entry = box.querySelector<HTMLElement>('[aria-current="page"]');
  // In a folded group the entry has no place.
  if (!entry || entry.getClientRects().length === 0) return;
  const at = entry.getBoundingClientRect();
  const area = box.getBoundingClientRect();
  if (at.top >= area.top && at.bottom <= area.bottom) return;
  box.scrollTop += at.top - area.top - (box.clientHeight - at.height) / 2;
}

/**
 * The words of the view. Strings, not functions, because they go from the
 * server to the browser: in `pageOf`, `{number}` and `{count}` are replaced.
 */
export interface ReadingLayoutLabels {
  toc: string;
  /** The short word of the button of the reading bar. */
  tocButton: string;
  showToc: string;
  show: string;
  collapse: string;
  closeToc: string;
  close: string;
  pageOf: string;
  /** The name of the place in the bundle that the reading bar shows. */
  location?: string;
}

/** Below this width the header and the reading bar leave while the reader scrolls down. */
const BARS_LEAVE = "(max-width: 63.99rem)";
/** They leave only this far down the page, in pixels, and after a movement of this size. */
const BARS_FROM = 200;
const BARS_STEP = 8;

/** The arrow before a foldable line; it turns when the line is open. */
function Arrow({ level }: { level: "section" | "group" }) {
  const open =
    level === "section" ? "group-open/section:rotate-90" : "group-open/group:rotate-90";
  return (
    <span
      aria-hidden
      className={`inline-block w-3 shrink-0 text-[11px] leading-none text-okf-muted transition-transform motion-reduce:transition-none ${open}`}
    >
      ▶
    </span>
  );
}

const SUMMARY =
  "flex cursor-pointer list-none items-baseline gap-2 [&::-webkit-details-marker]:hidden";

function Entry({ entry, onNavigate }: { entry: TocEntryView; onNavigate?: () => void }) {
  return entry.href ? (
    <Link
      href={entry.href}
      onClick={onNavigate}
      aria-current={entry.active ? "page" : undefined}
      className={
        entry.active
          ? "block border-l-2 border-okf-accent pl-3 font-medium text-okf-accent"
          : "block border-l-2 border-transparent pl-3 text-okf-ink/80 transition-colors hover:border-okf-line hover:text-okf-accent"
      }
    >
      {entry.text}
    </Link>
  ) : (
    <span className="block border-l-2 border-transparent pl-3 text-okf-muted">
      {entry.text}
    </span>
  );
}

function Entries({
  entries,
  foldable,
  onNavigate,
}: {
  entries: (TocEntryView | TocGroupView)[];
  foldable: boolean;
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-1">
      {entries.map((entry, i) => (
        <li key={i}>
          {isGroup(entry) ? (
            <Group group={entry} foldable={foldable} onNavigate={onNavigate} />
          ) : (
            <Entry entry={entry} onNavigate={onNavigate} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** A group: its title, below it indented its entries. */
function Group({
  group,
  foldable,
  onNavigate,
}: {
  group: TocGroupView;
  foldable: boolean;
  onNavigate?: () => void;
}) {
  const list = (
    <div className="mt-1 ml-[0.4rem] border-l border-okf-line pl-2">
      <Entries entries={group.entries} foldable={foldable} onNavigate={onNavigate} />
    </div>
  );
  const active = hasActive(group.entries);
  const title = `font-medium ${active ? "text-okf-ink" : "text-okf-ink/80"}`;
  if (!foldable) {
    return (
      <div className="mt-2">
        <p className={`pl-3 ${title}`}>{group.title}</p>
        {list}
      </div>
    );
  }
  return (
    <details open={active} className="group/group">
      <summary className={`${SUMMARY} py-0.5 transition-colors hover:text-okf-accent ${title}`}>
        <Arrow level="group" />
        <span>{group.title}</span>
      </summary>
      {list}
    </details>
  );
}

/** The list of the contents, shared by the column and the drawer; `onNavigate` closes the drawer. */
function TocList({
  sections,
  foldable,
  labels,
  onNavigate,
}: {
  sections: TocSectionView[];
  foldable: boolean;
  labels: ReadingLayoutLabels;
  onNavigate?: () => void;
}) {
  const sectionTitle =
    "font-okf-display text-sm font-semibold uppercase tracking-wide text-okf-muted";
  return (
    <nav aria-label={labels.toc} className="text-[15px]">
      {sections.map((section, i) => {
        const entries = (
          <Entries entries={section.entries} foldable={foldable} onNavigate={onNavigate} />
        );
        // A section without a title has no line to fold it at.
        if (foldable && section.title) {
          return (
            <details
              key={i}
              open={hasActive(section.entries)}
              className="group/section mb-3 last:mb-0"
            >
              <summary className={`${SUMMARY} mb-2 hover:text-okf-accent ${sectionTitle}`}>
                <Arrow level="section" />
                <span>{section.title}</span>
              </summary>
              {entries}
            </details>
          );
        }
        return (
          <div key={i} className="mb-5 last:mb-0">
            {section.title && <p className={`mb-2 ${sectionTitle}`}>{section.title}</p>}
            {entries}
          </div>
        );
      })}
    </nav>
  );
}

export function ReadingLayout({
  sections,
  bundleTitle,
  shortTitle,
  bundleHref,
  current,
  chapter = null,
  storageKey,
  foldable = false,
  aside,
  panel,
  wide = false,
  labels,
  children,
}: {
  sections: TocSectionView[];
  bundleTitle: string;
  shortTitle?: string;
  bundleHref: string;
  /** Where the current page stands in the order of the bundle, for the reading bar. */
  current: { number: number; count: number } | null;
  /** The chapter the page stands in, shown after the bundle in the reading bar. */
  chapter?: { title: string; href: string | null } | null;
  /** Where the folded state is kept in the browser, per application. */
  storageKey: string;
  /** Sections and groups fold; open at first is only what holds the current page. */
  foldable?: boolean;
  /** What stands above the contents, in the column and in the drawer. */
  aside?: ReactNode;
  /** The panel of the page: overview, connections and technical data. */
  panel?: {
    details: ReactNode;
    graph: ReactNode;
    relationships?: ReactNode;
    technical?: ReactNode;
    labels: PagePanelLabels;
  };
  /** The page takes the whole width beside the contents, such as a graph. */
  wide?: boolean;
  labels: ReadingLayoutLabels;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Pinned on a wide screen, the panel takes a column and the view widens by it.
  const docked = usePagePanelDocked() && panel !== undefined;
  // Narrow: the drawer is closed at first, so that it does not cover the text.
  // It is open for the address it was opened at: navigating to a page closes it.
  const [drawerAt, setDrawerAt] = useState<string | null>(null);
  const drawerOpen = drawerAt === pathname;
  const setDrawerOpen = (open: boolean) => setDrawerAt(open ? pathname : null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const tocRef = useRef<HTMLDivElement>(null);
  // Where the view itself has scrolled the contents to, for which page, and
  // from where: the place to keep, which the first render may be too tall for.
  const tocPlaced = useRef<{ page: string | null; from: number; top: number } | null>(null);
  // The distance of the top and bottom of the contents to the edges of the window.
  const [tocTop, setTocTop] = useState(32);
  const [tocBottom, setTocBottom] = useState(32);
  // Narrow: the reading bar stays right below the header, whatever its height.
  const [barTop, setBarTop] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);
  // Narrow: the header and the reading bar leave while the reader scrolls
  // down and return when he scrolls up, so that the text has the screen.
  const [away, setAway] = useState(false);
  // Wide: folded, the column gives its width to the page.
  const [collapsed, setCollapsedState] = useState(tocCollapsed);

  // Every change goes into the module and the storage, to outlive the next page and a reload.
  const setCollapsed = (value: boolean) => {
    tocCollapsed = value;
    try {
      window.localStorage.setItem(storageKey, value ? "1" : "0");
    } catch {
      // Private mode or blocked storage: then only the module variable applies.
    }
    setCollapsedState(value);
  };

  // First render in the browser: take the stored state before painting. The
  // server does not know it and always delivers the open column.
  useIsomorphicLayoutEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored === null) return;
      const value = stored === "1";
      tocCollapsed = value;
      setCollapsedState(value);
    } catch {
      // No storage, nothing to take.
    }
  }, [storageKey]);

  /**
   * The contents hang at the window, not at the article: otherwise the end of
   * the article would push them up and out of view, by the height of the
   * footer. Fixed at the window they would cover the header above and the
   * footer below, so the top is never above the bottom of the header and the
   * bottom never below the top of the footer, both measured as they stand.
   */
  useEffect(() => {
    const update = () => {
      const aside = asideRef.current;
      if (!aside) return;
      const header = document.querySelector("header");
      const footer = document.querySelector("footer");
      const footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
      const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
      setTocTop(Math.max(headerBottom + 32, aside.getBoundingClientRect().top));
      setTocBottom(Math.max(32, window.innerHeight - footerTop));
      setBarTop(header ? header.offsetHeight : 0);
      // A section link lands below what stays at the top of the window: the
      // header, and on a narrow screen the reading bar under it.
      const bar = barRef.current;
      const covered = (header ? header.offsetHeight : 0) + (bar ? bar.offsetHeight : 0);
      document.documentElement.style.setProperty("--spacing-okf-anchor", `${covered + 16}px`);
    };
    update();
    // The browser went to the section of the address before this was known.
    const target = window.location.hash
      ? document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
      : null;
    const head = parseFloat(
      document.documentElement.style.getPropertyValue("--okf-page-head-height") || "0",
    );
    const covered = (barRef.current?.offsetHeight ?? 0) + head + 80;
    if (target && target.getBoundingClientRect().top < covered) target.scrollIntoView();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // A change of the height of the page without scroll or resize moves the footer too.
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
      document.documentElement.style.removeProperty("--spacing-okf-anchor");
    };
  }, [pathname]);

  /**
   * The contents keep their place from page to page, and the current page is
   * in view. The footer can take room from the column after the first
   * render, so this runs again when the edges move, until the reader scrolls
   * the contents himself.
   */
  const currentHref = activeHref(sections.flatMap((s) => s.entries));
  useIsomorphicLayoutEffect(() => {
    const box = tocRef.current;
    if (!box) return;
    if (collapsed) {
      tocPlaced.current = null;
      return;
    }
    const placed = tocPlaced.current;
    let from = box.scrollTop;
    if (placed?.page === currentHref) {
      if (placed.top !== from) return;
      from = placed.from;
    } else if (!placed && tocScroll?.bundle === bundleHref) {
      from = tocScroll.top;
    }
    box.scrollTop = from;
    revealCurrent(box);
    tocPlaced.current = { page: currentHref, from, top: box.scrollTop };
  }, [currentHref, bundleHref, collapsed, tocTop, tocBottom]);

  /**
   * Below the width of the column the header and the reading bar take a
   * fifth of a phone. They leave on scrolling down and return on scrolling
   * up, at the top of the page, when the keyboard reaches one of them, and
   * while a menu of the header or the drawer is open. The header belongs to
   * the application: it reads `data-okf-bars-away` on the root element.
   */
  useEffect(() => {
    const narrow = window.matchMedia(BARS_LEAVE);
    const header = document.querySelector("header");
    const inBars = (node: Element | null) =>
      !!node && (!!header?.contains(node) || !!barRef.current?.contains(node));
    const held = () =>
      (inBars(document.activeElement) && !!document.activeElement?.matches(":focus-visible")) ||
      !!header?.querySelector('[aria-expanded="true"], details[open], .okf-search-field__drop');
    let last = Math.max(0, window.scrollY);
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      // A few pixels are a finger resting, not a direction.
      if (Math.abs(y - last) < BARS_STEP) return;
      const down = y > last;
      last = y;
      setAway(narrow.matches && down && y > BARS_FROM && !held());
    };
    const show = () => setAway(false);
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Element && inBars(event.target) && held()) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    narrow.addEventListener("change", show);
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      narrow.removeEventListener("change", show);
      document.removeEventListener("focusin", onFocus);
      setAway(false);
    };
  }, [pathname]);
  const barsAway = away && !drawerOpen;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-okf-bars-away", barsAway);
    return () => document.documentElement.removeAttribute("data-okf-bars-away");
  }, [barsAway]);

  // Opening moves the focus into the drawer; Escape closes it.
  useEffect(() => {
    if (!drawerOpen) return;
    const trigger = document.activeElement;
    drawerRef.current?.focus({ preventScroll: true });
    if (drawerRef.current) revealCurrent(drawerRef.current);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerAt(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, [drawerOpen]);

  return (
    <>
      <div
        className={`mx-auto px-6 lg:flex lg:gap-10 ${
          wide ? "py-4" : `py-6 lg:py-10 ${docked ? "max-w-[97.5rem]" : "max-w-okf-page"}`
        }`}
      >
        {/* The column: the contents stand fixed beside the page and scroll in
          their own area. Folded, only a narrow strip stays, short enough to
          need no scrolling. */}
        <aside
          ref={asideRef}
          className={`hidden transition-[width] duration-300 ease-out motion-reduce:transition-none lg:block lg:shrink-0 ${
            collapsed ? "lg:w-10" : "lg:w-72"
          }`}
        >
          {/* One container for both states, so that the width can glide. */}
          <div
            ref={tocRef}
            onScroll={(e) => {
              if (!collapsed)
                tocScroll = { bundle: bundleHref, top: e.currentTarget.scrollTop };
            }}
            className={`fixed transition-[width] duration-300 ease-out motion-reduce:transition-none ${
              collapsed
                ? "w-10"
                : "w-72 overflow-x-hidden overflow-y-auto overscroll-contain pr-3"
            }`}
            style={collapsed ? { top: tocTop } : { top: tocTop, bottom: tocBottom }}
          >
            {collapsed ? (
              /* The whole strip is the button: the turned word alone would be a
               target only a few pixels wide. */
              <button
                key="collapsed"
                type="button"
                onClick={() => setCollapsed(false)}
                aria-expanded={false}
                aria-label={labels.showToc}
                className="okf-toc-appear group flex w-10 items-center gap-4 py-2 [writing-mode:vertical-rl]"
              >
                <span className="text-xs font-semibold tracking-widest text-okf-muted uppercase transition-colors group-hover:text-okf-accent">
                  {labels.toc}
                </span>
                <span className="text-xs text-okf-muted transition-colors group-hover:text-okf-accent">
                  {labels.show}
                </span>
              </button>
            ) : (
              /* A fixed width, so that the text does not wrap while the column opens. */
              <div key="open" className="okf-toc-appear w-[17rem]">
                {aside}
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-widest text-okf-muted uppercase">
                    {labels.toc}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCollapsed(true)}
                    aria-expanded={true}
                    className="shrink-0 text-xs text-okf-muted transition-colors hover:text-okf-accent"
                  >
                    {labels.collapse}
                  </button>
                </div>
                <TocList sections={sections} foldable={foldable} labels={labels} />
              </div>
            )}
          </div>
        </aside>

        {/* Narrow: the reading bar that stays below the header, with its button.
          Scrolling down it leaves upwards with the header. */}
        <div
          ref={barRef}
          data-reading-bar
          style={{
            top: barTop,
            transform: barsAway ? `translateY(calc(-100% - ${barTop}px))` : undefined,
          }}
          className="transition-transform duration-200 ease-out motion-reduce:transition-none sticky z-30 -mx-6 mb-6 border-b border-okf-line bg-okf-canvas/95 px-4 py-1 backdrop-blur lg:hidden"
        >
          <div className="flex flex-wrap items-center gap-x-2 text-sm text-okf-muted">
            {/* The bundle and the chapter of the page: the breadcrumb of a narrow screen. */}
            <nav
              aria-label={labels.location}
              className="min-w-0 flex-1 wrap-anywhere max-sm:basis-full"
            >
              {/* The start page of the bundle, with its tools. */}
              <Link
                href={bundleHref}
                title={bundleTitle}
                className="text-okf-ink hover:text-okf-accent"
                data-bundle-home-link
              >
                <HomeIcon className="mr-1 inline-block align-[-0.125em]" />
                {shortTitle ?? bundleTitle}
              </Link>
              {chapter && (
                <>
                  <span aria-hidden className="mx-1.5 text-okf-faint">
                    ›
                  </span>
                  {chapter.href ? (
                    <Link href={chapter.href} className="hover:text-okf-accent">
                      {chapter.title}
                    </Link>
                  ) : (
                    <span>{chapter.title}</span>
                  )}
                </>
              )}
            </nav>
            {/* On a phone the bar has room for the bundle and the two buttons only. */}
            {current && (
              <span className="contents max-sm:hidden">
                <span aria-hidden className="text-okf-faint">
                  |
                </span>
                <span className="shrink-0">
                  {labels.pageOf
                    .replace("{number}", String(current.number))
                    .replace("{count}", String(current.count))}
                </span>
              </span>
            )}
            <span aria-hidden className="hidden text-okf-faint sm:inline">
              |
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(!drawerOpen)}
              aria-expanded={drawerOpen}
              aria-controls="reading-toc"
              aria-label={labels.toc}
              className="min-h-11 min-w-11 shrink-0 font-medium text-okf-accent"
            >
              {labels.tocButton}
            </button>
            {panel && (
              <>
                <span aria-hidden className="text-okf-faint">
                  |
                </span>
                <PagePanelButton
                  label={panel.labels.open}
                  counts={panel.labels}
                  className="min-h-11 min-w-11 shrink-0 font-medium text-okf-accent"
                />
              </>
            )}
          </div>
        </div>

        {/* Narrow: the drawer with the contents. */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/30"
              onClick={() => setDrawerOpen(false)}
              aria-hidden
            />
            <div
              id="reading-toc"
              ref={drawerRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={labels.toc}
              className="absolute top-0 left-0 h-full w-4/5 max-w-sm overflow-y-auto bg-okf-canvas p-6 shadow-xl outline-none"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-widest text-okf-muted uppercase">
                  {labels.toc}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={labels.closeToc}
                  className="text-sm text-okf-muted transition-colors hover:text-okf-accent"
                >
                  {labels.close}
                </button>
              </div>
              <TocList
                sections={sections}
                foldable={foldable}
                labels={labels}
                onNavigate={() => setDrawerOpen(false)}
              />
              <div className="mt-6 border-t border-okf-line pt-4">{aside}</div>
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">{children}</div>
        {panel && (
          <PagePanel
            details={panel.details}
            graph={panel.graph}
            relationships={panel.relationships}
            technical={panel.technical}
            labels={panel.labels}
            top={barTop}
          />
        )}
      </div>
    </>
  );
}
