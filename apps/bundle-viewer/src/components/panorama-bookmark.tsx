"use client";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useState, useTransition } from "react";
import type { Texts } from "../i18n/en";
import { bookmark } from "../app/reading-actions";

export function PanoramaBookmark({
  slug,
  route,
  saved,
  labels,
}: {
  slug: string;
  route: string;
  saved: boolean;
  labels: Texts["personal"];
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const label = saved ? labels.remove : labels.save;
  return (
    <>
      {error && <span role="alert">{labels.error}</span>}
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={saved}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(false);
            try {
              setError(!(await bookmark(slug, route, !saved)));
            } catch {
              setError(true);
            }
          })
        }
      >
        <BookmarkIcon aria-hidden="true" />
      </button>
    </>
  );
}
