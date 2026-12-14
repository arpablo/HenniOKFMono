"use client";
import { type ReactNode, useContext, useEffect, useState, useTransition } from "react";
import { BookIcon, BookmarkIcon, HomeIcon } from "@okfmono/okf-react/icons";
import { ReadingMode } from "@okfmono/okf-react/page-panel";
import { bookmark, visited, rememberSection } from "../app/reading-actions";
import { toggleFeatured } from "../app/settings/featured-action";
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
  /** The other actions of the page, which stand between the bookmark and the rest. */
  children?: ReactNode;
  state: { admin: boolean; saved: boolean; enabled: boolean; featured?: boolean } | null;
}) {
  const mode = useContext(ReadingMode);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(state?.saved);
  const [featured, setFeatured] = useState(!!state?.featured);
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
      {state && (
        <>
          <button
            className="okf-button okf-page-action"
            type="button"
            disabled={pending}
            aria-pressed={!!saved}
            title={saved ? l.remove : l.save}
            onClick={() =>
              start(async () => {
                setError(false);
                try {
                  if (await bookmark(bundle, route, !saved)) setSaved(!saved);
                  else setError(true);
                } catch {
                  setError(true);
                }
              })
            }
          >
            <BookmarkIcon />
            <span className="okf-page-action__label">{saved ? l.remove : l.save}</span>
          </button>
        </>
      )}
      {children}
      {state?.admin && (
        <button
          className="okf-button okf-page-action"
          type="button"
          disabled={pending}
          aria-pressed={featured}
          title={featured ? l.unfeature : l.feature}
          onClick={() =>
            start(async () => {
              setError(false);
              try {
                if (await toggleFeatured(bundle, !featured)) setFeatured(!featured);
                else setError(true);
              } catch {
                setError(true);
              }
            })
          }
        >
          <HomeIcon />
          <span className="okf-page-action__label">{featured ? l.unfeature : l.feature}</span>
        </button>
      )}
      {/* Only where the contents stand in a column: reading mode folds it away. */}
      <button
        type="button"
        className="okf-button okf-page-action max-lg:hidden"
        aria-pressed={mode.active}
        title={mode.active ? l.exit : l.mode}
        onClick={mode.toggle}
      >
        <BookIcon />
        <span className="okf-page-action__label">{mode.active ? l.exit : l.mode}</span>
      </button>
      {error && (
        <span role="alert" className="text-sm">
          {l.error}
        </span>
      )}
    </>
  );
}
