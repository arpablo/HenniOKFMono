import type { ReactNode } from "react";
import type { HazardLevel } from "@okfmono/okf/hazards";
import { format } from "./i18n";
import type { MediaView } from "./media-view";

/**
 * A safety message as a box: the signal word of its level on the colour of
 * that level, the safety alert sign beside it, then the kind of the hazard
 * as its title, the symbol of the hazard, and the message. The colours are
 * those of ANSI Z535 and ISO 3864 and stay the same in every style variant.
 * The signal word comes from the level, in the language of the reader. A
 * hazard without a known level shows the word its author wrote, or "Hazard".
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
  signal = null,
  title,
  sign = null,
  symbol = null,
  labels,
  children,
}: {
  level: HazardLevel | null;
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
  return (
    <aside
      className={`okf-hazard okf-hazard--${level ?? "unknown"}`}
      data-okf-hazard={level ?? "unknown"}
      aria-label={format(labels.message, { signal: word })}
    >
      <p className="okf-hazard__head">
        {/* Decoration: the signal word says the same. */}
        {sign && <img src={sign.href} alt="" className="okf-hazard__sign" />}
        <span className="okf-hazard__signal">{word}</span>
      </p>
      <div className="okf-hazard__body">
        {symbol && <img src={symbol.href} alt="" className="okf-hazard__symbol" />}
        <div className="okf-hazard__text">
          {title && <p className="okf-hazard__title">{title}</p>}
          {children}
        </div>
      </div>
    </aside>
  );
}
