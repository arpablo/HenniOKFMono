import { type Locale, INTL_LOCALE } from "./i18n";

/**
 * A time of a bundle in the language of the UI, in UTC, so that every reader
 * sees the same instant. A date without a time of day stays a date. The raw
 * value of the file is one hover away.
 */

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function formatInstant(iso: string, locale: Locale, dateOnly = false): string {
  const d = new Date(iso);
  const intl = INTL_LOCALE[locale];
  return dateOnly
    ? d.toLocaleDateString(intl, {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      })
    : d.toLocaleString(intl, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
        timeZoneName: "short",
      });
}

export function Instant({
  iso,
  raw,
  locale,
}: {
  iso: string;
  raw?: string | null;
  locale: Locale;
}) {
  const dateOnly = raw ? DATE_ONLY.test(raw.trim()) : false;
  return (
    <time dateTime={iso} title={raw ?? undefined} className="okf-time">
      {formatInstant(iso, locale, dateOnly)}
    </time>
  );
}
