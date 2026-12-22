import { staleFindings } from "@okfmono/okf-index/read";
import { type BackupState, backupProblem } from "./backup";
import type { LibraryState } from "./library";

/** What needs the admin now, as the overview of the settings shows it. */
export type Attention = {
  /** The last reading failed as a whole; the message stays English. */
  reading: string | null;
  /** What is wrong with the library file while it could be read. */
  libraryErrors: string[];
  /** The sources with an error in the last reading. */
  sources: { id: string; error: string }[];
  /** The bundles with pages past their date of review, in the order of the library. */
  reviews: { slug: string; title: string; pages: number }[];
  backup: "failed" | "overdue" | null;
};

export function attentionOf(
  library: LibraryState,
  backup: BackupState | null,
  now = new Date(),
): Attention {
  const due = new Map<string, number>();
  for (const f of staleFindings(now)) {
    if (f.bundle) due.set(f.bundle, (due.get(f.bundle) ?? 0) + 1);
  }
  const reading = library.run?.failure?.error ?? null;
  return {
    reading,
    // A library file that cannot be taken stands in both; it is said once.
    libraryErrors: library.errors.filter((e) => e !== reading),
    sources: library.results.flatMap((r) =>
      r.error ? [{ id: r.source.id, error: r.error }] : [],
    ),
    reviews: library.bundles.flatMap((b) => {
      const pages = due.get(b.slug);
      return pages ? [{ slug: b.slug, title: b.title, pages }] : [];
    }),
    backup: backupProblem(backup, now),
  };
}
