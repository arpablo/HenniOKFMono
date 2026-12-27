"use client";
import { useState, useTransition } from "react";
import { HomeIcon } from "@okfmono/okf-react/icons";
import { toggleFeatured } from "../app/settings/featured-action";
import type { Texts } from "../i18n/en";

/**
 * For the admin, on the start page of a bundle: features the bundle, or one
 * of its maps, on the home page of the library, or takes it off. It saves at
 * once. Whether it is featured comes from the server alone, which renders the
 * page anew after a change: featuring a map takes the bundle off, and the
 * other way round.
 */
export function FeatureToggle({
  bundle,
  map,
  featured,
  labels: l,
}: {
  bundle: string;
  /** The map to feature instead of the bundle as a whole. */
  map?: { route: string; title: string };
  featured: boolean;
  labels: Texts["personal"];
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const text = featured ? l.unfeature : l.feature;
  return (
    <>
      <button
        className="okf-button inline-flex items-center gap-2"
        type="button"
        disabled={pending}
        aria-pressed={featured}
        aria-label={map && `${text}: ${map.title}`}
        data-feature-toggle
        onClick={() =>
          start(async () => {
            setError(false);
            try {
              if (!(await toggleFeatured(bundle, !featured, map?.route))) setError(true);
            } catch {
              setError(true);
            }
          })
        }
      >
        <HomeIcon />
        <span>{text}</span>
      </button>
      {error && (
        <span role="alert" className="text-sm">
          {l.error}
        </span>
      )}
    </>
  );
}
