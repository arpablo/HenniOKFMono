"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  closePagePanel,
  closeThread,
  enterPagePanel,
  keepPagePanelScroll,
  openPagePanel,
  pinPagePanel,
  restorePagePanelScroll,
  revealElement,
  showPagePanelView,
  threadAt,
  usePagePanel,
} from "./page-panel-state";
import { useConceptCommentCount } from "./comment-mode-state";
import { format } from "./i18n";
import { CloseIcon, PinIcon, SpeechIcon } from "./icons";

/**
 * The panel of a page on the right: what stands around the text of a page
 * (its details: tags, date, sources, provenance, links to it, front matter)
 * and its connections and technical data. It opens first with the overview and keeps the
 * view chosen from page to page. The view "Connections" leads to the graphs,
 * which need more room than the panel has. Not pinned, it lays over the page from the right and
 * leaves the reading position as it was. Open, it stays open on the next page
 * from `PAGE_PANEL_STAYS` on; on a phone, where it covers the page, moving to
 * another page closes it. The parts unfolded in it and the place scrolled to
 * are kept from page to page.
 * On wide screens (`PAGE_PANEL_WIDE`) it can be pinned and then stands as a
 * column beside the text.
 *
 * The details stay in the document while the panel is closed, so that a
 * footnote or a badge that points into them finds its target: the panel
 * opens first (`revealElement`).
 */

/** From this width on the panel can be pinned as a column; the text keeps its width beside it. */
export const PAGE_PANEL_WIDE = "(min-width: 90rem)";

/** From this width on the open panel leaves room for the page and stays open on the next one. */
export const PAGE_PANEL_STAYS = "(min-width: 64rem)";

// The server does not run layout effects and would warn about them.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The words of the panel. Strings, because they go from the server to the browser. */
export interface PagePanelLabels {
  /** The button that opens it, and its title. */
  open: string;
  views: string;
  details: string;
  graph: string;
  technical: string;
  pin: string;
  unpin: string;
  close: string;
  /** The title of a thread of comments shown in the panel. */
  thread: string;
  /** Back from the thread to the views. */
  back: string;
  /** For the button: the open comments on the panel "Concept", one and `{n}`. */
  conceptCommentsOne?: string;
  conceptComments?: string;
}

/** The element a thread of comments is drawn into while the panel shows it. */
export const PAGE_PANEL_THREAD_ID = "okf-page-panel-thread";

function subscribeWide(notify: () => void): () => void {
  const query = window.matchMedia(PAGE_PANEL_WIDE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Whether the window is wide enough for the pinned column. */
export function useWide(): boolean {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(PAGE_PANEL_WIDE).matches,
    () => false,
  );
}

/** Whether the panel stands as a column: pinned, on a wide screen. */
export function usePagePanelDocked(): boolean {
  const { pinned } = usePagePanel();
  return useWide() && pinned;
}

/** The button that opens the panel; it is not shown while the panel stands as a column. */
export function PagePanelButton({
  label,
  className,
  children,
  counts,
}: {
  label: string;
  className?: string;
  children?: ReactNode;
  /** The words for the open comments on the panel "Concept"; without them no number. */
  counts?: Pick<PagePanelLabels, "conceptCommentsOne" | "conceptComments">;
}) {
  const docked = usePagePanelDocked();
  const { openAt } = usePagePanel();
  const pathname = usePathname();
  const n = useConceptCommentCount();
  if (docked) return null;
  const words = n === 1 ? counts?.conceptCommentsOne : counts?.conceptComments;
  return (
    <button
      type="button"
      onClick={() => openPagePanel()}
      aria-expanded={openAt === pathname}
      aria-controls="okf-page-panel"
      className={className}
    >
      {children ?? label}
      {n > 0 && words && " "}
      {n > 0 && words && (
        <span className="okf-panel-count" data-concept-comments={n}>
          <SpeechIcon />
          <span aria-hidden>{n}</span>
          <span className="sr-only">{format(words, { n })}</span>
        </span>
      )}
    </button>
  );
}

/**
 * A link of the panel to another view of the same page, such as its graph.
 * The panel stays as it was for the way back, except on a phone, where it
 * would cover the page the reader comes back to.
 */
export function PagePanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!window.matchMedia(PAGE_PANEL_STAYS).matches) closePagePanel();
      }}
    >
      {children}
    </Link>
  );
}

const ACTION = "okf-inspector-action";
const VIEWS = ["details", "graph", "technical"] as const;

export function PagePanel({
  details,
  graph,
  relationships,
  technical,
  labels,
  top,
}: {
  details: ReactNode;
  /** What stands first in the view "Connections": the ways to the graphs. */
  graph: ReactNode;
  relationships?: ReactNode;
  technical?: ReactNode;
  labels: PagePanelLabels;
  /** The distance from the top of the window where the column stands, below the header. */
  top: number;
}) {
  const pathname = usePathname();
  const state = usePagePanel();
  const wide = useWide();
  const docked = wide && state.pinned;
  const open = state.openAt === pathname;
  const overlay = open && !docked;
  const views = technical == null ? VIEWS.slice(0, 2) : VIEWS;
  const view = state.view === "technical" && technical == null ? "details" : state.view;
  const thread = threadAt(state, pathname);
  const panelRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  // A pinned panel needs no opening, and unpinned later it closes.
  useIsomorphicLayoutEffect(
    () => enterPagePanel(pathname, !docked && window.matchMedia(PAGE_PANEL_STAYS).matches),
    [pathname],
  );

  // The details come back at the place they were scrolled to, on this page and the next.
  const showsView = (docked || open) && thread === null;
  useIsomorphicLayoutEffect(() => {
    if (thread !== null && panelRef.current) panelRef.current.scrollTop = 0;
    if (showsView && panelRef.current && viewRef.current) {
      restorePagePanelScroll(panelRef.current, viewRef.current);
    }
  }, [showsView, pathname, docked, view, thread]);

  // Over the page: the focus moves in, closing gives the focus back.
  useEffect(() => {
    if (!overlay) return;
    opener.current = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      const back = opener.current;
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
    };
  }, [overlay]);

  // Escape closes a thread first, back to the views or with the panel; then the panel.
  useEffect(() => {
    if (!overlay && thread === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (thread !== null) closeThread();
      else closePagePanel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [overlay, thread]);

  /**
   * A link within the page: to the details, it opens the panel if need be
   * and scrolls only the panel, not the page; from the panel over the page
   * to the text, it closes the panel first.
   */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!link) return;
      const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const panel = panelRef.current;
      if (!panel) return;
      if (panel.contains(target)) {
        e.preventDefault();
        revealElement(id);
      } else if (overlay && panel.contains(link)) {
        e.preventDefault();
        closePagePanel();
        requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [overlay]);

  const column: CSSProperties | undefined = docked
    ? { top: top + 24, maxHeight: `calc(100vh - ${top + 48}px)` }
    : undefined;

  return (
    <div
      className={docked ? "contents" : overlay ? "fixed inset-0 z-50" : "hidden"}
      data-page-panel-mode={docked ? "pinned" : overlay ? "open" : "closed"}
    >
      {overlay && (
        <div className="absolute inset-0 bg-black/30" onClick={closePagePanel} aria-hidden />
      )}
      <aside
        id="okf-page-panel"
        ref={panelRef}
        data-page-panel=""
        tabIndex={-1}
        role={overlay ? "dialog" : undefined}
        aria-modal={overlay ? true : undefined}
        aria-label={thread !== null ? labels.thread : labels.open}
        style={column}
        onScroll={(e) => {
          if (showsView && viewRef.current) {
            keepPagePanelScroll(e.currentTarget, viewRef.current);
          }
        }}
        className={
          docked
            ? "okf-page-panel okf-page-panel--pinned sticky w-80 shrink-0 self-start overflow-y-auto overscroll-contain outline-none"
            : "okf-page-panel absolute top-0 right-0 h-full w-[92%] max-w-[28rem] overflow-y-auto overscroll-contain bg-okf-canvas px-4 pb-5 shadow-xl outline-none sm:px-6"
        }
      >
        <div className="okf-inspector-bar">
          <span className="okf-inspector-title">
            {thread !== null ? labels.thread : labels.open}
          </span>
          <span className="flex items-center">
            {thread !== null && (
              <button type="button" onClick={closeThread} className={ACTION}>
                {state.thread?.wasOpen ? labels.back : labels.close}
              </button>
            )}
            {thread === null && wide && (
              <button
                type="button"
                onClick={() => pinPagePanel(!docked)}
                aria-label={docked ? labels.unpin : labels.pin}
                title={docked ? labels.unpin : labels.pin}
                aria-pressed={docked}
                className={ACTION}
              >
                <PinIcon />
              </button>
            )}
            {thread === null && !docked && (
              <button
                type="button"
                onClick={closePagePanel}
                aria-label={labels.close}
                title={labels.close}
                className={ACTION}
              >
                <CloseIcon />
              </button>
            )}
          </span>
        </div>
        {thread !== null && (
          <div
            id={PAGE_PANEL_THREAD_ID}
            tabIndex={-1}
            role="region"
            aria-label={labels.thread}
            className="okf-page-panel__thread outline-none"
          />
        )}
        <div
          role="tablist"
          aria-label={labels.views}
          hidden={thread !== null}
          className="okf-inspector-tabs"
        >
          {views.map((v, i) => (
            <button
              key={v}
              type="button"
              role="tab"
              id={`okf-page-panel-tab-${v}`}
              aria-selected={view === v}
              aria-controls={`okf-page-panel-${v}`}
              onClick={() => showPagePanelView(v)}
              tabIndex={view === v ? 0 : -1}
              onKeyDown={(event) => {
                const step =
                  event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                if (!step && event.key !== "Home" && event.key !== "End") return;
                event.preventDefault();
                const index =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? views.length - 1
                      : (i + step + views.length) % views.length;
                const next = views[index];
                showPagePanelView(next);
                document.getElementById("okf-page-panel-tab-" + next)?.focus();
              }}
            >
              {labels[v]}
            </button>
          ))}
        </div>
        {views.map((v) => (
          <div
            key={v}
            role="tabpanel"
            id={`okf-page-panel-${v}`}
            ref={view === v ? viewRef : undefined}
            tabIndex={0}
            aria-labelledby={`okf-page-panel-tab-${v}`}
            hidden={view !== v || thread !== null}
            className={`okf-page-panel__${v}`}
          >
            {v === "details" ? (
              details
            ) : v === "technical" ? (
              technical
            ) : (
              <>
                {graph}
                {relationships}
              </>
            )}
          </div>
        ))}
      </aside>
    </div>
  );
}
