"use client";
import { useContext, useEffect, useState, useTransition } from "react";
import { ReadingMode } from "@okfmono/okf-react/page-panel";
import { bookmark, visited, rememberSection } from "../app/reading-actions";
import { toggleFeatured } from "../app/settings/featured-action";
import type { Texts } from "../i18n/en";

export function Tools({
  bundle,
  route,
  labels: l,
  state,
}: {
  bundle: string;
  route: string;
  labels: Texts["personal"];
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
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        className="okf-button"
        aria-pressed={mode.active}
        onClick={mode.toggle}
      >
        {mode.active ? l.exit : l.mode}
      </button>
      {state && (
        <>
          <button
            className="okf-button"
            type="button"
            disabled={pending}
            aria-pressed={!!saved}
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
            {saved ? l.remove : l.save}
          </button>
        </>
      )}
      {state?.admin && (
        <button
          className="okf-button"
          type="button"
          disabled={pending}
          aria-pressed={featured}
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
          {featured ? l.unfeature : l.feature}
        </button>
      )}
      {error && <span role="alert">{l.error}</span>}
    </div>
  );
}
