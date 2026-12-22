import Link from "next/link";
import type { ReactNode } from "react";
import { STATUS_PATH } from "@okfmono/okf-next/paths";
import { fill } from "@okfmono/okf-react/fill";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import { Instant } from "@okfmono/okf-react/time";
import type { Texts } from "../i18n/en";
import { SOURCES_PATH, findingsAddress } from "../lib/addresses";
import { attentionOf } from "../lib/attention";
import type { BackupState } from "../lib/backup";
import type { LibraryState } from "../lib/library";

type Entry = { key: string; title: string; href: string; detail?: ReactNode };

/**
 * The overview at the top of the settings: what needs the admin now, each
 * with a link to the page that helps, or one line that nothing does. Below
 * stand the last reading and the last backup.
 */
export function AttentionOverview({
  library,
  backup,
  locale,
  t,
}: {
  library: LibraryState;
  backup: BackupState | null;
  locale: Locale;
  t: Texts;
}) {
  const A = t.settingsPage.attention;
  const found = attentionOf(library, backup);
  const entries: Entry[] = [];
  // Messages of the server stay English, like the logs.
  const english = (text: string) => <span lang="en">{text}</span>;
  if (found.reading) {
    entries.push({
      key: "reading",
      title: A.reading,
      href: STATUS_PATH,
      detail: english(found.reading),
    });
  }
  if (found.libraryErrors.length > 0) {
    entries.push({
      key: "library",
      title: format(A.library, { n: found.libraryErrors.length }),
      href: STATUS_PATH,
      detail: english(found.libraryErrors[0]),
    });
  }
  for (const s of found.sources) {
    entries.push({
      key: `source-${s.id}`,
      title: format(A.source, { name: s.id }),
      href: SOURCES_PATH,
      detail: english(s.error),
    });
  }
  if (found.backup) {
    entries.push({
      key: "backup",
      title: found.backup === "failed" ? A.backupFailed : A.backupOverdue,
      href: `${STATUS_PATH}#backup`,
      detail: backup?.error ? english(backup.error) : undefined,
    });
  }
  if (found.reviews.length > 0) {
    entries.push({
      key: "reviews",
      title: format(A.reviews, { n: found.reviews.reduce((n, r) => n + r.pages, 0) }),
      href: STATUS_PATH,
      detail: found.reviews.map((r, i) => (
        <span key={r.slug}>
          {i > 0 && ", "}
          <Link href={findingsAddress(r.slug, { code: "stale" })} className="okf-link">
            {format(A.reviewsOf, { title: r.title, n: r.pages })}
          </Link>
        </span>
      )),
    });
  }
  return (
    <section
      aria-labelledby="attention"
      data-attention={entries.length}
      className="mt-6 rounded-okf border border-okf-line bg-okf-surface px-5 py-4 md:mt-10"
    >
      <h2 id="attention" className="text-lg font-medium text-okf-ink">
        {entries.length > 0 ? A.title : A.none}
      </h2>
      {entries.length > 0 && (
        <ul className="mt-2 divide-y divide-okf-line">
          {entries.map((e) => (
            <li
              key={e.key}
              data-attention-entry={e.key}
              className="grid gap-x-6 gap-y-1 py-3 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            >
              <Link
                href={e.href}
                className="min-w-0 font-medium wrap-anywhere text-okf-ink underline-offset-4 hover:text-okf-accent hover:underline"
              >
                {e.title}
              </Link>
              {e.detail && (
                <p className="min-w-0 text-[15px] wrap-anywhere text-okf-text">{e.detail}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-okf-muted">
        {library.run && (
          <span>
            {fill(A.lastRead, { time: <Instant iso={library.run.at} locale={locale} /> })}
          </span>
        )}
        <span>
          {!backup
            ? A.noBackup
            : backup.lastSuccess
              ? fill(A.lastBackup, {
                  time: <Instant iso={backup.lastSuccess} locale={locale} />,
                })
              : A.noSuccess}
        </span>
      </p>
    </section>
  );
}
