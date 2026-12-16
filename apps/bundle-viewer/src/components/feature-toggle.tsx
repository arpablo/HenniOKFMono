"use client";
import { useState, useTransition } from "react";
import { HomeIcon } from "@okfmono/okf-react/icons";
import { toggleFeatured } from "../app/settings/featured-action";
import type { Texts } from "../i18n/en";

/**
 * For the admin, on the start page of a bundle: features the bundle on the
 * home page of the library, or takes it off. It saves at once.
 */
export function FeatureToggle({
  bundle,
  featured: initial,
  labels: l,
}: {
  bundle: string;
  featured: boolean;
  labels: Texts["personal"];
}) {
  const [pending, start] = useTransition();
  const [featured, setFeatured] = useState(initial);
  const [error, setError] = useState(false);
  return (
    <>
      <button
        className="okf-button inline-flex items-center gap-2"
        type="button"
        disabled={pending}
        aria-pressed={featured}
        data-feature-toggle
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
        <span>{featured ? l.unfeature : l.feature}</span>
      </button>
      {error && (
        <span role="alert" className="text-sm">
          {l.error}
        </span>
      )}
    </>
  );
}
