import type Database from "better-sqlite3";
import type { MarketplaceInfo } from "@okfmono/okf-plugins/export";
import type { ReleaseReview } from "@okfmono/okf-plugins/releases";
import { changeRelease, releaseView } from "../src/lib/release-store";

export type Approved = Extract<ReleaseReview, { ok: true }>;

/** Approves every candidate that passed its review, one change each, and returns them. */
export function approveAll(
  db: Database.Database,
  actor: string,
  base: string,
  market: MarketplaceInfo,
  reviews: readonly ReleaseReview[],
): Approved[] {
  const approved = reviews.filter((r): r is Approved => r.ok);
  for (const review of approved)
    changeRelease(db, actor, base, releaseView(db).revision, {
      kind: "approve",
      market,
      review,
    });
  return approved;
}
