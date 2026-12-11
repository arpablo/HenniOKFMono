"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Safety messages a reader folds. While the style variant asks for it,
 * `data-hazards-collapsible` on `html` with `open` or `closed`, the signal
 * word panel of every box becomes a switch for the mouse, Enter and the
 * space bar, with `aria-expanded`. The state stands as `data-collapsed` on
 * the box, and the style sheet hides all but the panel and the title.
 *
 * Without JavaScript nothing happens and every safety message stays open: a
 * safety message must never be out of reach.
 */

const HAZARD = ".okf-hazard";
const PANEL = ":scope > .okf-hazard__head";
/** Records in which setting a box was set up. */
const MARK = "data-collapsible";
const SETTING = "data-hazards-collapsible";

function set(hazard: Element, collapsed: boolean): void {
  hazard.toggleAttribute("data-collapsed", collapsed);
  hazard.querySelector(PANEL)?.setAttribute("aria-expanded", String(!collapsed));
}

/** Brings every safety message of the page into the state of the setting. */
function setUp(): void {
  const applies = document.documentElement.getAttribute(SETTING);
  for (const hazard of document.querySelectorAll(HAZARD)) {
    const panel = hazard.querySelector(PANEL);
    if (!panel) continue;
    if (!applies) {
      if (!hazard.hasAttribute(MARK)) continue;
      hazard.removeAttribute(MARK);
      hazard.removeAttribute("data-collapsed");
      for (const name of ["role", "tabindex", "aria-expanded"]) panel.removeAttribute(name);
      continue;
    }
    // Set up in this setting already: what the reader opened or closed stays.
    if (hazard.getAttribute(MARK) === applies) continue;
    hazard.setAttribute(MARK, applies);
    panel.setAttribute("role", "button");
    panel.setAttribute("tabindex", "0");
    set(hazard, applies === "closed");
  }
}

/** The safety message whose signal word panel the event hit, or null. */
function hit(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const panel = target.closest('.okf-hazard__head[role="button"]');
  const hazard = panel?.parentElement;
  return hazard?.matches(HAZARD) ? hazard : null;
}

export function CollapsibleHazards() {
  const path = usePathname();

  // Set up anew after every change of page.
  useEffect(() => {
    setUp();
  }, [path]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const hazard = hit(e.target);
      if (hazard) set(hazard, !hazard.hasAttribute("data-collapsed"));
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const hazard = hit(e.target);
      if (!hazard) return;
      e.preventDefault();
      set(hazard, !hazard.hasAttribute("data-collapsed"));
    };
    // A jump to a target in a collapsed safety message opens it.
    const jump = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      const hazard = target?.closest(`${HAZARD}[data-collapsed]`);
      if (hazard) {
        set(hazard, false);
        target?.scrollIntoView();
      }
    };
    // The setting changes with the style variant; new boxes come with new content.
    let planned = 0;
    const plan = () => {
      cancelAnimationFrame(planned);
      planned = requestAnimationFrame(setUp);
    };
    const style = new MutationObserver(plan);
    style.observe(document.documentElement, { attributes: true, attributeFilter: [SETTING] });
    const content = new MutationObserver(plan);
    content.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    window.addEventListener("hashchange", jump);
    setUp();
    jump();
    return () => {
      cancelAnimationFrame(planned);
      style.disconnect();
      content.disconnect();
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
      window.removeEventListener("hashchange", jump);
    };
  }, []);

  return null;
}
