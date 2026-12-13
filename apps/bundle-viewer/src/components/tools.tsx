"use client";
import { useContext, useEffect, useState, useTransition } from "react";
import { ReadingMode } from "@okfmono/okf-react/page-panel";
import { bookmark, visited } from "../app/reading-actions";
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
  state: { saved: boolean; enabled: boolean } | null;
}) {
  const mode = useContext(ReadingMode);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(state?.saved);
  useEffect(() => {
    if (!state?.enabled) return;
    function visit() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", visit);
      void visited(bundle, route).catch(() => setError(true));
    }
    document.addEventListener("visibilitychange", visit);
    visit();
    return () => document.removeEventListener("visibilitychange", visit);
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
      {error && <span role="alert">{l.error}</span>}
    </div>
  );
}
