import { INTL_LOCALE, type Locale, format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import type { Day, DayCount } from "../lib/visits";

/** How often the start page and the welcome page were opened, a row per day and their sum. */
export function VisitTable({
  days,
  sum,
  sumDays,
  locale,
  t,
}: {
  days: readonly Day[];
  sum: DayCount;
  sumDays: number;
  locale: Locale;
  t: Texts;
}) {
  const V = t.visits;
  const cell = "py-2 pl-3 text-right tabular-nums sm:pl-4";
  // Short, so that a row stays one line on a phone.
  const short = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "2-digit",
    month: locale === "de" ? "2-digit" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const numbers = (c: DayCount) =>
    [c.homeGuests, c.homeSignedIn, c.welcome, c.welcomeFirst].map((n, i) => (
      <td key={i} className={cell}>
        {n.toLocaleString(INTL_LOCALE[locale])}
      </td>
    ));
  return (
    <table className="w-full border-collapse text-sm" data-visits>
      <thead className="text-okf-muted">
        <tr>
          <th rowSpan={2} scope="col" className="py-2 text-left align-bottom font-medium">
            {V.day}
          </th>
          <th colSpan={2} scope="colgroup" className="pt-2 pl-3 text-right font-medium">
            {V.home}
          </th>
          <th colSpan={2} scope="colgroup" className="pt-2 pl-3 text-right font-medium">
            {V.welcome}
          </th>
        </tr>
        <tr>
          {[V.guests, V.signedIn, V.views, V.first].map((name) => (
            <th
              key={name}
              scope="col"
              className="py-2 pl-3 text-right align-bottom font-normal sm:pl-4"
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="border-t border-okf-line font-medium" data-visits-sum>
          <th scope="row" className="py-2 text-left font-medium">
            {format(V.sum, { n: sumDays })}
          </th>
          {numbers(sum)}
        </tr>
        {days.map((d) => (
          <tr key={d.date} className="border-t border-okf-line">
            <th scope="row" className="py-2 text-left font-normal whitespace-nowrap">
              <time dateTime={d.date}>{short.format(new Date(d.date))}</time>
            </th>
            {numbers(d)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
