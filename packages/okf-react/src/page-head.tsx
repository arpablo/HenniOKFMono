"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ChevronIcon } from "./icons";

/**
 * The head of a page to read: the way to it, its title, and what belongs to
 * it, such as the tags, the description and the actions. It stays below the
 * header while the text scrolls, and a button folds it to one line with the
 * title. The browser remembers that choice for every page.
 *
 * Where it would leave the text less than `ROOM` of the window, as on a phone,
 * the head scrolls along until only the height of the line is left and then
 * becomes the line by itself. The page keeps its length meanwhile, so the text
 * does not jump. The button then lays the whole head over the text.
 *
 * What is drawn stands as `data-view` on the element: `full`, `line`, or
 * `open` for the head laid over the text. Without JavaScript it is missing,
 * and the head scrolls away like any text.
 */

const KEY = "okf:page-head-folded";
/** The part of the window the text keeps below a head that stays whole. */
const ROOM = 0.4;
/** The part of the window that a head laid over the text may reach down to. */
const OPEN_TO = 0.7;
/** The part of the visible text a page turned by the keyboard goes on by. */
const PAGE = 0.875;

/** The choice of the reader. The module outlives the way to the next page. */
let folded = false;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type View = "full" | "line" | "open";

export interface PageHeadLabels {
  /** The word on the button and its full name, for each state. */
  fold: string;
  foldName: string;
  unfold: string;
  unfoldName: string;
}

export function PageHead({
  above,
  title,
  labels,
  children,
}: {
  /** What stands above the title, such as the breadcrumb. */
  above?: ReactNode;
  title: string;
  labels: PageHeadLabels;
  /** What stands below the title. */
  children?: ReactNode;
}) {
  const startRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const measured = useRef({ height: 0, width: 0, bars: 0 });
  /** Whether the reader has laid the head over the text. */
  const opened = useRef(false);
  const [view, setView] = useState<View>("full");

  /** Draws the head for the place the page is scrolled to; `measure` when a size has changed. */
  const place = useCallback((measure: boolean) => {
    const start = startRef.current;
    const head = headRef.current;
    const room = roomRef.current;
    if (!start || !head || !room) return;
    const root = document.documentElement;
    const rem = parseFloat(getComputedStyle(root).fontSize);
    const line =
      rem * parseFloat(getComputedStyle(head).getPropertyValue("--okf-page-head-line"));
    const size = measured.current;
    if (measure) {
      const header = document.querySelector("header");
      const bar = document.querySelector<HTMLElement>("[data-reading-bar]");
      size.bars = (header?.offsetHeight ?? 0) + (bar?.offsetHeight ?? 0);
      head.dataset.view = "full";
      head.style.maxHeight = room.style.height = "";
      size.height = head.offsetHeight;
      size.width = head.offsetWidth;
    }
    const { height, bars } = size;
    const top = start.getBoundingClientRect().top;
    const stays = bars + height <= window.innerHeight * (1 - ROOM);
    // How far a head that does not stay whole leaves before it is the line.
    const lift = folded || stays ? 0 : Math.max(0, height - line);
    const past = lift > 0 && top <= bars - lift;
    if (!past) opened.current = false;
    const next: View = folded ? "line" : !past ? "full" : opened.current ? "open" : "line";
    const most = window.innerHeight * OPEN_TO - bars;
    const shown = next === "line" ? line : next === "open" ? Math.min(height, most) : height;
    head.dataset.view = next;
    head.toggleAttribute("data-leaves", lift > 0 && !past);
    head.toggleAttribute("data-stuck", top < bars && (lift === 0 || past));
    head.style.setProperty("--okf-page-head-bars", `${bars}px`);
    head.style.top = `${bars - (past ? 0 : lift)}px`;
    head.style.maxHeight = next === "open" ? `${most}px` : "";
    // The room the whole head takes stays, so that the text keeps its place.
    room.style.height = past ? `${height - shown}px` : "";
    root.style.setProperty("--okf-page-head-height", `${lift > 0 && !past ? line : shown}px`);
    setView(next);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const head = headRef.current;
    if (!head) return;
    try {
      folded = window.localStorage.getItem(KEY) === "1";
    } catch {
      // Blocked storage: the choice then lasts until a reload.
    }
    place(true);
    const onScroll = () => place(false);
    const onResize = () => place(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const sizes = new ResizeObserver(() => {
      // As a line it changes its height only by what is drawn here.
      if (head.dataset.view === "full" || head.offsetWidth !== measured.current.width)
        place(true);
    });
    sizes.observe(head);
    const bars = new ResizeObserver(onResize);
    for (const bar of document.querySelectorAll("header, [data-reading-bar]"))
      bars.observe(bar);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      sizes.disconnect();
      bars.disconnect();
      document.documentElement.style.removeProperty("--okf-page-head-height");
    };
  }, [place]);

  /**
   * A page turned by the keyboard goes on by the part of the window that
   * shows the text. The browser would go by the whole window, and the lines
   * behind the head would never be seen.
   */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const { key, shiftKey, target } = event;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (key !== "PageDown" && key !== "PageUp" && key !== " ") return;
      if (!(target instanceof HTMLElement) || target.isContentEditable) return;
      if (key === " " && target !== document.body) return;
      // A field, a menu or an area that scrolls by itself keeps its keys.
      if (target !== document.body && !startRef.current?.parentElement?.contains(target))
        return;
      if (target.closest("input, select, textarea, [role=dialog], [data-view=open]")) return;
      const head = headRef.current;
      if (!head?.hasAttribute("data-stuck")) return;
      event.preventDefault();
      const seen = window.innerHeight - head.getBoundingClientRect().bottom;
      const up = key === "PageUp" || (key === " " && shiftKey);
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({
        top: (up ? -1 : 1) * seen * PAGE,
        behavior: calm ? "auto" : "smooth",
      });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const toggle = () => {
    if (view === "open") {
      opened.current = false;
    } else if (view === "line" && !folded) {
      opened.current = true;
    } else {
      folded = !folded;
      try {
        if (folded) window.localStorage.setItem(KEY, "1");
        else window.localStorage.removeItem(KEY);
      } catch {
        // See above.
      }
      // Where the whole head does not stay, unfolding lays it over the text.
      opened.current = !folded;
    }
    place(true);
  };

  const line = view === "line";
  return (
    <>
      <div ref={startRef} aria-hidden />
      <div ref={headRef} className="okf-page-head">
        {above && <div className="okf-page-head__above">{above}</div>}
        <h1 className="okf-page-head__title" title={line ? title : undefined}>
          {title}
        </h1>
        <button
          type="button"
          onClick={toggle}
          aria-label={line ? labels.unfoldName : labels.foldName}
          title={line ? labels.unfoldName : labels.foldName}
          className="okf-page-head__fold"
        >
          <span className="okf-page-head__fold-word">{line ? labels.unfold : labels.fold}</span>
          <ChevronIcon className={line ? undefined : "okf-page-head__up"} />
        </button>
        <div className="okf-page-head__below">{children}</div>
      </div>
      <div ref={roomRef} aria-hidden />
    </>
  );
}
