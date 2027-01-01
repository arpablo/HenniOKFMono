import type { ConceptMetadata, Contract, EffectiveStatus, VerifiedEvent } from "./metadata.ts";

/**
 * Provenance, trust and lifecycle computed when a page is shown or queried: the trust tier from the current verification events
 *, the staleness from `stale_after`, the lifecycle and
 * the attestability of an Attested Computation. Nothing here is
 * stored by the sync: it depends on the time and must not drift between two
 * syncs. Every function takes `now`, so a test fixes the clock. Pure.
 *
 * Words: "human-reviewed" and "machine-confirmed" are what the standard says
 * and nothing more; stale means "due for review", not "wrong".
 */

export const TRUST_TIERS = ["unverified", "machine-confirmed", "human-reviewed"] as const;
export type TrustTier = (typeof TRUST_TIERS)[number];

/** What the trust computation needs of a page; the stored JSON of the index has this shape. */
export type TrustInput = Pick<ConceptMetadata, "generated" | "verified">;

export type HistoryEntry = {
  event: VerifiedEvent;
  /**
   * `current`: counts for the tier; `before-last-change`: older than
   * `generated.at`; `not-counted`: missing or unreadable
   * `by` or `at`, with `event.reason`.
   */
  state: "current" | "before-last-change" | "not-counted";
};

export type Trust = {
  tier: TrustTier;
  /**
   * Why every valid event counts as current: `generated` is absent, or
   * it has no readable `at` (unconfirmed determination of Claude, open
   * question 8). Null when `generated.at` is an instant.
   */
  allCurrentBecause: null | "no-generated" | "generated-without-at";
  /** Every event, latest `at` first; events without a readable `at` last. */
  history: HistoryEntry[];
  /** The most recent valid check: the counted event with the latest `at`. */
  latest: VerifiedEvent | null;
};

/** The trust tier and the history of a concept. */
export function computeTrust(page: TrustInput): Trust {
  const g = page.generated;
  const genAt = g?.at?.state === "instant" ? g.at.ms : null;
  const allCurrentBecause = !g
    ? "no-generated"
    : genAt === null
      ? "generated-without-at"
      : null;
  const history: HistoryEntry[] = page.verified.map((event) => {
    if (!event.counted || event.at?.state !== "instant") return { event, state: "not-counted" };
    const current = genAt === null || event.at.ms >= genAt;
    return { event, state: current ? "current" : "before-last-change" };
  });
  history.sort((a, b) => {
    const ta = a.event.at?.state === "instant" ? a.event.at.ms : -Infinity;
    const tb = b.event.at?.state === "instant" ? b.event.at.ms : -Infinity;
    return tb - ta || a.event.n - b.event.n;
  });
  const current = history.filter((h) => h.state === "current").map((h) => h.event);
  const tier: TrustTier =
    current.length === 0
      ? "unverified"
      : current.some((e) => e.by?.human)
        ? "human-reviewed"
        : "machine-confirmed";
  const latest = history.find((h) => h.state !== "not-counted")?.event ?? null;
  return { tier, allCurrentBecause, history, latest };
}

/**
 * When a source changed after the check of the page that builds on it, else
 * null. `source` is a concept of the same bundle that a `sources` entry of
 * the page names (the derivation edge of OKF §5.1); its last meaningful
 * change is its `generated.at`. It is held against the latest of the current
 * events that carry the tier: for a human-reviewed page those of people, so a
 * nightly process does not hide that the review is older. A page without a
 * current event and a source without a readable `generated.at` give null.
 * A signal beside the tier, which §5.3 computes from the page alone.
 */
export function sourceChangedSince(
  page: TrustInput,
  source: Pick<ConceptMetadata, "generated">,
): string | null {
  const changed = source.generated?.at;
  if (changed?.state !== "instant") return null;
  const { tier, history } = computeTrust(page);
  // The history is sorted, latest first.
  const check = history.find(
    (h) => h.state === "current" && (tier !== "human-reviewed" || h.event.by?.human),
  )?.event.at;
  return check?.state === "instant" && changed.ms > check.ms ? changed.iso : null;
}

/**
 * Whether the tier badge is shown (unconfirmed determination of Claude, open
 * question 7): only on the concepts of a bundle in which at least one concept
 * has `generated` or `verified`.
 */
export function showsTierBadge(bundle: { usesTrust: boolean }): boolean {
  return bundle.usesTrust;
}

export type Staleness =
  /** No `stale_after`: neither stale nor "fresh until". */
  | { state: "absent" }
  /** `now < stale_after`: the provenance panel names the review date. */
  | { state: "fresh"; until: string }
  /** `now >= stale_after`: due for review since that instant. */
  | { state: "stale"; since: string }
  /** Not readable: never fresh, shown with the raw value. */
  | { state: "malformed"; raw: string };

/** The staleness of a concept, only from `stale_after`. */
export function computeStaleness(
  staleAfter: ConceptMetadata["staleAfter"],
  now: Date,
): Staleness {
  if (!staleAfter) return { state: "absent" };
  if (staleAfter.state === "malformed") return { state: "malformed", raw: staleAfter.raw };
  return now.getTime() >= staleAfter.ms
    ? { state: "stale", since: staleAfter.iso }
    : { state: "fresh", until: staleAfter.iso };
}

/** Whether a page counts as fresh for filters and MCP: stale and malformed do not. */
export function isFresh(s: Staleness): boolean {
  return s.state === "fresh" || s.state === "absent";
}

export type Lifecycle = {
  effective: EffectiveStatus;
  /** The raw value, shown for an unknown status. */
  raw: string | null;
  /** Current knowledge: stable and draft; deprecated and unknown are not. */
  current: boolean;
  /** What the page shows: nothing, the "Draft" badge, the status badge with the raw value, or the banner. */
  display: "none" | "draft" | "status" | "deprecated";
};

export function computeLifecycle(status: ConceptMetadata["status"]): Lifecycle {
  const e = status.effective;
  return {
    effective: e,
    raw: status.raw,
    current: e === "stable" || e === "draft",
    display:
      e === "deprecated"
        ? "deprecated"
        : e === "draft"
          ? "draft"
          : e === "unknown"
            ? "status"
            : "none",
  };
}

export type Attestability = {
  attestable: boolean;
  reasons: Contract["reasons"];
  /** "due for review": the computation is stale or its review date malformed. */
  dueForReview: boolean;
};

/**
 * The state line of the contract card. "Attestable" only
 * means a consumer could attest a run; the application never runs anything
 * and never says "attested".
 */
export function computeAttestability(contract: Contract, staleness: Staleness): Attestability {
  return {
    attestable: contract.attestable,
    reasons: contract.reasons,
    dueForReview: staleness.state === "stale" || staleness.state === "malformed",
  };
}

/** The most a `superseded_by` chain is followed. */
export const REPLACEMENT_STEPS = 10;

/**
 * Follows `superseded_by` to the first page that is not deprecated, at most
 * 10 steps, stopping at a page seen before: a loop or a chain without an end
 * gives no replacement. `next` gives the
 * direct replacement of a page and whether that page is deprecated.
 */
export function followReplacement(
  start: string,
  next: (pageId: string) => { replacement: string | null; deprecated: boolean } | null,
): string | null {
  const seen = new Set<string>([start]);
  let at = start;
  for (let i = 0; i < REPLACEMENT_STEPS; i++) {
    const step = next(at);
    if (!step?.replacement) return null;
    const target = step.replacement;
    if (seen.has(target)) return null;
    seen.add(target);
    const t = next(target);
    if (!t) return null;
    if (!t.deprecated) return target;
    at = target;
  }
  return null;
}

/** Everything the reading view shows of trust and lifecycle, in one call. */
export function pageTrust(
  meta: Pick<ConceptMetadata, "generated" | "verified" | "status" | "staleAfter" | "contract">,
  now: Date,
): {
  trust: Trust;
  staleness: Staleness;
  lifecycle: Lifecycle;
  attestability: Attestability | null;
} {
  const staleness = computeStaleness(meta.staleAfter, now);
  return {
    trust: computeTrust(meta),
    staleness,
    lifecycle: computeLifecycle(meta.status),
    attestability: meta.contract ? computeAttestability(meta.contract, staleness) : null,
  };
}
