import type { ReactNode } from "react";
import type { HazardLevel } from "@okfmono/okf/hazards";
import { format } from "./i18n";
import type { MediaView } from "./media-view";

/**
 * A safety message as a box: the signal word panel with the safety alert
 * sign, the symbol of the hazard, then the kind of the hazard as its title
 * and the message. One sign, not two: the symbol of a hazard stands for
 * itself, and the general safety alert sign stands only where no symbol is
 * given. The style sheet draws the box in the form the style variant chose
 * (`data-hazard-form` on `html`). The safety colours stay the same in every
 * style variant. The signal word comes from the level, in the language of
 * the reader. A hazard without a known level shows the word its author
 * wrote, or "Hazard".
 */

export type HazardLabels = {
  /** The signal word of each level. */
  signals: Record<HazardLevel, string>;
  /** The word of a hazard without a level. */
  unknown: string;
  /** With `{signal}`: the name of the box for a screen reader. */
  message: string;
};

export function HazardBox({
  level,
  environment = false,
  signal = null,
  title,
  sign = null,
  symbol = null,
  labels,
  children,
}: {
  level: HazardLevel | null;
  /** A message on harm to nature, which has no level of its own. */
  environment?: boolean;
  /** The signal word as an author wrote it, used only without a level. */
  signal?: string | null;
  /** The kind of the hazard; text or a link to its page. */
  title: ReactNode;
  sign?: MediaView | null;
  symbol?: MediaView | null;
  labels: HazardLabels;
  children?: ReactNode;
}) {
  const word = level ? labels.signals[level] : signal || labels.unknown;
  const kind = level ?? (environment ? "environment" : "unknown");
  return (
    <aside
      className={`okf-hazard okf-hazard--${kind}`}
      data-okf-hazard={level ?? "unknown"}
      aria-label={format(labels.message, { signal: word })}
    >
      <div className="okf-hazard__head">
        {/* Decoration: the signal word says the same. */}
        {sign && !symbol && <img src={sign.href} alt="" className="okf-hazard__sign" />}
        <span className="okf-hazard__signal">{word}</span>
      </div>
      {symbol && (
        <div className="okf-hazard__signs">
          <img src={symbol.href} alt="" className="okf-hazard__symbol" />
        </div>
      )}
      <div className="okf-hazard__text">
        {title && <p className="okf-hazard__title">{title}</p>}
        {children}
      </div>
    </aside>
  );
}
