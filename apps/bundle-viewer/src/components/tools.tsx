"use client";
import { type ReactNode, useEffect, useState } from "react";
import { visited, rememberSection } from "../app/reading-actions";
import type { Texts } from "../i18n/en";

export function Tools({
  bundle,
  route,
  labels: l,
  state,
  children,
}: {
  bundle: string;
  route: string;
  labels: Texts["personal"];
  /** The actions of the page. */
  children?: ReactNode;
  state: { admin: boolean; enabled: boolean } | null;
}) {
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!state?.enabled) return;
    let closed = false;
    let timer: number | undefined;
    let entry: number | undefined;
    let previous: string | null = null;
    function schedule() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!entry || document.visibilityState !== "visible") return;
        const headings = document.querySelectorAll<HTMLElement>(
          "[data-comment-body] :is(h2,h3,h4,h5,h6)[id]",
        );
        let section: string | null = null;
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top > window.innerHeight * 0.35) break;
          if (heading.getClientRects().length) section = heading.id;
        }
        if (previous === section) return;
        previous = section;
        void rememberSection(entry, section).catch(() => setError(true));
      }, 650);
    }
    function visit() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", visit);
      void visited(bundle, route)
        .then((id) => {
          if (closed || typeof id !== "number") return;
          entry = id;
          window.addEventListener("scroll", schedule, { passive: true });
          if (location.hash || window.scrollY > 0) schedule();
        })
        .catch(() => setError(true));
    }
    document.addEventListener("visibilitychange", visit);
    visit();
    return () => {
      closed = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", visit);
    };
  }, [state?.enabled, bundle, route]);
  return (
    <>
      {children}
      {error && (
        <span role="alert" className="text-sm">
          {l.error}
        </span>
      )}
    </>
  );
}
