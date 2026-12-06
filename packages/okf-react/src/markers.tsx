import type { OkfLabels } from "./labels-en";
import { format } from "./i18n";
import type { Markers } from "@okfmono/okf-index/search";
import { ArchiveIcon, ClockIcon, DraftIcon } from "./icons";
import { TierIcon } from "./tier-badge";

/**
 * The compact markers of a page in a list: the tier where the bundle uses trust fields, draft, deprecated, an
 * unknown status and due for review, each as a small pill with icon and word,
 * never colour alone. Used in the search results, on tag pages and in the
 * lists of folders and bundles.
 */
export function CompactMarkers({ markers, t }: { markers: Markers; t: OkfLabels }) {
  const items: Array<{ key: string; className: string; icon: React.ReactNode; text: string }> =
    [];
  if (markers.tier) {
    items.push({
      key: "tier",
      className: `okf-badge--${markers.tier}`,
      icon: <TierIcon tier={markers.tier} />,
      text: t.trust.tier[markers.tier],
    });
  }
  if (markers.draft) {
    items.push({
      key: "draft",
      className: "okf-badge--status",
      icon: <DraftIcon />,
      text: t.trust.draft,
    });
  }
  if (markers.status !== null) {
    items.push({
      key: "status",
      className: "okf-badge--status",
      icon: <DraftIcon />,
      text: format(t.trust.status, { value: markers.status }),
    });
  }
  if (markers.deprecated) {
    items.push({
      key: "deprecated",
      className: "okf-badge--status",
      icon: <ArchiveIcon />,
      text: t.markers.deprecated,
    });
  }
  if (markers.stale) {
    items.push({
      key: "stale",
      className: "okf-badge--status",
      icon: <ClockIcon />,
      text: markers.stale === "stale" ? t.markers.stale : t.markers.malformed,
    });
  }
  if (items.length === 0) return null;
  return (
    <span className="okf-markers">
      {items.map((m) => (
        <span
          key={m.key}
          className={`okf-badge okf-badge--compact ${m.className}`}
          data-marker={m.key}
        >
          {m.icon}
          <span>{m.text}</span>
        </span>
      ))}
    </span>
  );
}

/**
 * The markers of an entry in the outline as words: the table of contents
 * takes only text in most layouts, so the tier is left out there and the
 * lifecycle follows the title.
 */
export function outlineSuffix(markers: Markers, t: OkfLabels): string {
  const words = [
    markers.draft ? t.trust.draft : null,
    markers.status !== null ? format(t.trust.status, { value: markers.status }) : null,
    markers.deprecated ? t.markers.deprecated : null,
    markers.stale === "stale" ? t.markers.stale : null,
    markers.stale === "malformed" ? t.markers.malformed : null,
  ].filter((w): w is string => w !== null);
  return words.length ? ` · ${words.join(" · ")}` : "";
}
