import type { ReactNode } from "react";
import { type Locale, INTL_LOCALE, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import type { Actor } from "@okfmono/okf/actor";
import type { SourceEntry, UsageWindow } from "@okfmono/okf/metadata";
import type { PathField } from "@okfmono/okf/resolve";
import type { Timestamp } from "@okfmono/okf/timestamp";
import type { Lifecycle, Staleness, Trust, TrustTier } from "@okfmono/okf/trust";
import { fill } from "./fill";
import {
  BookIcon,
  ReviewedIcon,
  ArchiveIcon,
  ClockIcon,
  DraftIcon,
  GearIcon,
  GroupIcon,
  PersonIcon,
  ToolIcon,
} from "./icons";
import { KeptDetails } from "./kept-details";
import { type Lookup, PathFieldView } from "./path-field";
import { TierBadge, TierIcon } from "./tier-badge";
import { Instant } from "./time";

/**
 * The trust display of a concept: the badges in the head,
 * the deprecated banner, the notice when it is due for review, the sources
 * panel and the provenance panel. Everything is computed when the page is
 * rendered, from the stored values and the current time (`pageTrust` in
 * `@okfmono/okf/trust`); nothing here is stored. The words are those of the
 * standard and nothing more: never "true", "correct", "approved" or
 * "attested", and stale means "due for review", not "wrong". Signals only,
 * never access control.
 */

/** The id of the provenance panel; the tier badge opens it. */
export const PROVENANCE_ID = "okf-provenance";
/** The id of the sources panel. */
export const SOURCES_ID = "okf-sources";

/** An actor of §7 with the icon of its form and its id. */
export function ActorView({ actor: a, t }: { actor: Actor; t: OkfLabels }) {
  const icon =
    a.form === "human" ? (
      <PersonIcon />
    ) : a.form === "team" ? (
      <GroupIcon />
    ) : a.form === "tool" ? (
      <ToolIcon />
    ) : a.form === "malformed" ? null : (
      <GearIcon />
    );
  const text =
    a.form === "human" || a.form === "team" || a.form === "process"
      ? a.id
      : a.form === "tool"
        ? `${a.producer} ${a.version}`
        : a.raw;
  return (
    <span className={`okf-actor okf-actor--${a.form}`} title={a.raw}>
      {icon}
      <span className="sr-only">{t.trust.actor[a.form]}: </span>
      <span className="okf-actor__id">{text}</span>
    </span>
  );
}

/** A timestamp of the bundle: the instant in UTC, or the raw text when it is not readable. */
function TimeOrRaw({ ts, locale }: { ts: Timestamp; locale: Locale }) {
  return ts.state === "instant" ? (
    <Instant iso={ts.iso} raw={ts.raw} locale={locale} />
  ) : (
    <code className="okf-raw">{ts.raw}</code>
  );
}

/** The badges of the head: the tier (where the bundle uses trust) and draft or unknown status. */
export function Badges({
  trust,
  lifecycle,
  showTier,
  t,
}: {
  trust: Trust;
  lifecycle: Lifecycle;
  showTier: boolean;
  t: OkfLabels;
}) {
  const status =
    lifecycle.display === "draft"
      ? t.trust.draft
      : lifecycle.display === "status"
        ? format(t.trust.status, { value: lifecycle.raw ?? "" })
        : null;
  if (!showTier && !status) return null;
  const tierText = t.trust.tier[trust.tier];
  return (
    <div className="okf-badges">
      {showTier && (
        <TierBadge
          tier={trust.tier}
          text={tierText}
          label={format(t.trust.tierButton, { tier: tierText })}
          panel={PROVENANCE_ID}
        />
      )}
      {status && (
        <span
          className={`okf-badge okf-badge--status okf-badge--${lifecycle.display}`}
          data-status={lifecycle.effective}
        >
          <DraftIcon />
          <span>{status}</span>
        </span>
      )}
    </div>
  );
}

/**
 * The banner at the top of the body of a deprecated page, with the direct
 * replacement as a link when `superseded_by` resolves, else the raw path
 * with "replacement not found".
 */
export function DeprecatedBanner({
  superseded,
  lookup,
  t,
}: {
  superseded: PathField | null;
  lookup: Lookup;
  t: OkfLabels;
}) {
  let replacement: ReactNode = null;
  if (superseded) {
    const resolved =
      superseded.state === "asset" ||
      (superseded.state === "page" &&
        superseded.file !== undefined &&
        lookup.page(superseded.file) !== null);
    replacement = (
      <p className="okf-banner__replacement">
        {resolved
          ? fill(t.trust.replacedBy, {
              target: <PathFieldView field={superseded} lookup={lookup} t={t} />,
            })
          : fill(t.trust.replacementNotFound, {
              target: <code className="okf-raw">{superseded.raw}</code>,
            })}
      </p>
    );
  }
  return (
    <div className="okf-banner okf-banner--deprecated" role="note">
      <ArchiveIcon />
      <div>
        <p>
          <strong>{t.trust.deprecated}</strong> {t.trust.deprecatedText}
        </p>
        {replacement}
      </div>
    </div>
  );
}

/** The notice below the head line of a page that is due for review or whose date is unreadable. */
export function StaleNotice({
  staleness: s,
  locale,
  t,
}: {
  staleness: Staleness;
  locale: Locale;
  t: OkfLabels;
}) {
  if (s.state === "stale") {
    return (
      <div className="okf-notice okf-notice--stale" role="note">
        <ClockIcon />
        <p>
          <strong>
            {fill(t.trust.dueSince, { date: <Instant iso={s.since} locale={locale} /> })}
          </strong>{" "}
          {t.trust.dueSentence}
        </p>
      </div>
    );
  }
  if (s.state === "malformed") {
    return (
      <div className="okf-notice okf-notice--malformed" role="note">
        <ClockIcon />
        <p>{fill(t.trust.malformed, { raw: <code className="okf-raw">{s.raw}</code> })}</p>
      </div>
    );
  }
  return null;
}

/** A source of the page that changed after the check of the page. */
export type ChangedSource = { title: string; href: string | null; changed: string };

/**
 * The notice of a page whose check is older than the last change of a concept
 * it names as its source (`sourceChangedSince` in `@okfmono/okf/trust`). It
 * stands beside the tier and never changes it.
 */
export function SourceChangedNotice({
  sources,
  locale,
  t,
}: {
  sources: ChangedSource[];
  locale: Locale;
  t: OkfLabels;
}) {
  if (sources.length === 0) return null;
  const list = sources.map((s, i) => (
    <span key={i}>
      {i > 0 && ", "}
      {s.href ? <a href={s.href}>{s.title}</a> : s.title} (
      <Instant iso={s.changed} locale={locale} />)
    </span>
  ));
  return (
    <div className="okf-notice okf-notice--source-changed" role="note">
      <ClockIcon />
      <p>
        <strong>{t.trust.sourceNewer}</strong>{" "}
        {fill(t.trust.sourceNewerText, { sources: list })}
      </p>
    </div>
  );
}

function usage(
  s: SourceEntry,
  shared: UsageWindow | null,
  locale: Locale,
  t: OkfLabels,
): ReactNode {
  if (s.usageCount === null) return null;
  const n = s.usageCount.toLocaleString(INTL_LOCALE[locale]);
  const w = s.usageWindow ?? shared;
  if (w) {
    return fill(t.trust.usesWindow, {
      n,
      from: <TimeOrRaw ts={w.from} locale={locale} />,
      to: <TimeOrRaw ts={w.to} locale={locale} />,
    });
  }
  return format(t.trust.uses, { n });
}

/**
 * The sources panel below the body: one row per valid entry in the order of
 * the file, each with its anchor `source-<id>` for the footnotes (only the
 * entry that footnotes join; a second entry with the same id has none).
 * Sources are never sorted or ranked by their usage. Without valid entries
 * there is no panel.
 */
/**
 * The credibility of a source that is a concept of the same bundle: its tier and whether it is due
 * for review, one level deep, never more. `tier` is null where the bundle
 * shows no tiers. `changed` is the instant of its last change when that came
 * after the check of the page.
 */
export type SourceCredibility = {
  tier: TrustTier | null;
  stale: boolean;
  changed?: string | null;
};

export function SourcesPanel({
  collapsible = false,
  sources,
  usageWindow,
  lookup,
  locale,
  t,
  credibility,
}: {
  collapsible?: boolean;
  sources: SourceEntry[];
  usageWindow: UsageWindow | null;
  lookup: Lookup;
  locale: Locale;
  t: OkfLabels;
  /** Per number of a source entry (`n`) the credibility of its in-bundle concept. */
  credibility?: ReadonlyMap<number, SourceCredibility>;
}) {
  if (sources.length === 0) return null;
  const list = (
    <ol className="okf-sources__list">
      {sources.map((s) => {
        const details: ReactNode[] = [];
        if (s.author) {
          details.push(
            <span key="author">
              {t.trust.author}: <ActorView actor={s.author} t={t} />
            </span>,
          );
        }
        if (s.lastModified) {
          details.push(
            <span key="changed">
              {fill(t.trust.sourceChanged, {
                date: <TimeOrRaw ts={s.lastModified} locale={locale} />,
              })}
            </span>,
          );
        }
        const used = usage(s, usageWindow, locale, t);
        if (used) details.push(<span key="usage">{used}</span>);
        const cred = credibility?.get(s.n);
        if (cred && (cred.tier || cred.stale || cred.changed)) {
          details.push(
            <span
              key="credibility"
              className="okf-source__credibility inline-flex flex-wrap items-center gap-x-2 gap-y-1"
            >
              {cred.tier && (
                <span className={`okf-badge okf-badge--tier okf-badge--${cred.tier}`}>
                  <TierIcon tier={cred.tier} />
                  <span>{t.trust.tier[cred.tier]}</span>
                </span>
              )}
              {cred.stale && <span className="okf-marker--stale">{t.markers.stale}</span>}
              {cred.changed && (
                <span className="okf-marker--source-changed">
                  {fill(t.markers.sourceChanged, {
                    date: <Instant iso={cred.changed} locale={locale} />,
                  })}
                </span>
              )}
            </span>,
          );
        }
        return (
          <li
            key={s.n}
            id={s.joinable ? s.anchor : undefined}
            className="okf-source"
            data-source={s.id ?? undefined}
          >
            <span className="okf-source__label">
              {s.resource.state === "descriptor" ? (
                <>
                  {s.title && <span className="okf-source__title">{s.title}</span>}
                  {s.title && " · "}
                  <PathFieldView field={s.resource} lookup={lookup} t={t} />
                </>
              ) : (
                <PathFieldView
                  field={s.resource}
                  lookup={lookup}
                  t={t}
                  label={s.title ?? undefined}
                />
              )}
            </span>
            {details.length > 0 && (
              <span className="okf-source__details">
                {details.map((d, i) => (
                  <span key={i}>
                    {i > 0 && " · "}
                    {d}
                  </span>
                ))}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
  if (collapsible)
    return (
      <KeptDetails id={SOURCES_ID} fold="sources" className="okf-panel okf-sources">
        <summary>
          <BookIcon />
          {t.trust.sources}
          <span>{sources.length}</span>
        </summary>
        {list}
      </KeptDetails>
    );
  return (
    <section
      id={SOURCES_ID}
      aria-labelledby={`${SOURCES_ID}-title`}
      className="okf-panel okf-sources"
    >
      <h2 id={`${SOURCES_ID}-title`} className="okf-panel__title">
        {t.trust.sources}
      </h2>
      {list}
    </section>
  );
}

/**
 * The provenance panel, closed: who generated the content and when, every
 * verification event, latest first, with its state, and the tier with the
 * sentence that explains it. In a bundle
 * without any trust field it says only "No trust information".
 */
export function ProvenancePanel({
  trust,
  tier,
  generated,
  staleness,
  usesTrust,
  locale,
  t,
}: {
  trust: Trust;
  tier: TrustTier;
  generated: { by: Actor; at: Timestamp | null } | null;
  staleness: Staleness;
  usesTrust: boolean;
  locale: Locale;
  t: OkfLabels;
}) {
  const fresh =
    staleness.state === "fresh" ? (
      <p className="okf-provenance__due">
        {fill(t.trust.dueOn, { date: <Instant iso={staleness.until} locale={locale} /> })}
      </p>
    ) : null;
  return (
    <KeptDetails fold="provenance" id={PROVENANCE_ID} className="okf-panel okf-provenance">
      <summary>
        <ReviewedIcon />
        <h2 className="okf-panel__title">{t.trust.provenance}</h2>
      </summary>
      {!usesTrust ? (
        <div className="okf-provenance__body">
          <p>{t.trust.noTrust}</p>
          {fresh}
        </div>
      ) : (
        <div className="okf-provenance__body">
          <p className={`okf-provenance__tier okf-provenance__tier--${tier}`}>
            <TierIcon tier={tier} /> {t.trust.tierSentence[tier]}
          </p>
          {trust.allCurrentBecause && <p>{t.trust.allCurrent[trust.allCurrentBecause]}</p>}
          <p className="okf-provenance__generated">
            {!generated
              ? t.trust.noGeneration
              : generated.at?.state === "instant"
                ? fill(t.trust.generatedBy, {
                    actor: <ActorView actor={generated.by} t={t} />,
                    time: (
                      <Instant iso={generated.at.iso} raw={generated.at.raw} locale={locale} />
                    ),
                  })
                : fill(t.trust.generatedByNoTime, {
                    actor: <ActorView actor={generated.by} t={t} />,
                  })}
          </p>
          {fresh}
          <h3 className="okf-provenance__subtitle">{t.trust.verifications}</h3>
          {trust.history.length === 0 ? (
            <p>{t.trust.noVerifications}</p>
          ) : (
            <ol className="okf-provenance__history">
              {trust.history.map((h) => (
                <li
                  key={h.event.n}
                  className={`okf-event okf-event--${h.state}`}
                  data-state={h.state}
                >
                  {h.state === "not-counted" ? (
                    <>
                      <code className="okf-raw">{h.event.raw}</code>{" "}
                      <span className="okf-event__state">
                        ({t.trust.event[h.state]}
                        {h.event.reason ? `: ${t.trust.reasons[h.event.reason]}` : ""})
                      </span>
                    </>
                  ) : (
                    <>
                      {fill(t.trust.eventLine, {
                        actor: h.event.by ? <ActorView actor={h.event.by} t={t} /> : "",
                        time:
                          h.event.at?.state === "instant" ? (
                            <Instant
                              iso={h.event.at.iso}
                              raw={h.event.at.raw}
                              locale={locale}
                            />
                          ) : (
                            ""
                          ),
                      })}{" "}
                      <span className="okf-event__state">({t.trust.event[h.state]})</span>
                    </>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </KeptDetails>
  );
}
