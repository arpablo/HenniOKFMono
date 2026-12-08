"use client";

import type { TrustTier } from "@okfmono/okf/trust";
import { ConfirmedIcon, ReviewedIcon, UnverifiedIcon } from "./icons";
import { revealElement } from "./page-panel-state";

/** The icon of a trust tier; the text next to it says the same. */
export function TierIcon({ tier }: { tier: TrustTier }) {
  return tier === "human-reviewed" ? (
    <ReviewedIcon />
  ) : tier === "machine-confirmed" ? (
    <ConfirmedIcon />
  ) : (
    <UnverifiedIcon />
  );
}

/**
 * The tier badge in the head of a concept: icon and text, never colour alone, and a button that opens the
 * provenance panel and moves the focus there.
 */
export function TierBadge({
  tier,
  text,
  label,
  panel,
}: {
  tier: TrustTier;
  text: string;
  /** The accessible name: the tier and what the button does. */
  label: string;
  /** The id of the `details` of the provenance panel. */
  panel: string;
}) {
  return (
    <button
      type="button"
      className={`okf-badge okf-badge--tier okf-badge--${tier}`}
      aria-label={label}
      aria-controls={panel}
      data-tier={tier}
      onClick={() => {
        // Where the provenance stands in the panel of the page, the panel opens first.
        revealElement(panel, (d) => {
          if (d instanceof HTMLDetailsElement) d.open = true;
          d.querySelector("summary")?.focus({ preventScroll: true });
        });
      }}
    >
      <TierIcon tier={tier} />
      <span>{text}</span>
    </button>
  );
}
