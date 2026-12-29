import Link from "next/link";
import type {
  PageLink,
  PageNavigation,
  TocEntryView,
  TocSectionView,
} from "@okfmono/okf-index/view";
import { format } from "./i18n";
import { FolderIcon } from "./icons";
import type { OkfLabels } from "./labels-en";
import { TurnLink } from "./page-turn";

/**
 * Where a reader stands in a bundle: the breadcrumb, previous and next page,
 * and the table of contents from the outline. The data comes from
 * `pageNavigation()` and `tableOfContents()` of `@okfmono/okf-index/view`.
 */

export function Breadcrumbs({
  navigation,
  place = [],
  t,
}: {
  navigation: Pick<PageNavigation, "bundle" | "trail">;
  /** Where the bundle stands before its own title: the library, then its folders. */
  place?: { title: string; href: string; folder?: boolean }[];
  t: OkfLabels;
}) {
  return (
    <nav aria-label={t.reading.breadcrumbs} className="okf-breadcrumbs">
      <ol>
        {place.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>
              {p.folder && <FolderIcon className="okf-breadcrumbs__folder" />}
              {p.title}
            </Link>
          </li>
        ))}
        <li>
          <Link href={navigation.bundle.href}>{navigation.bundle.title}</Link>
        </li>
        {navigation.trail.map((c, i) => (
          <li key={i}>{c.href ? <Link href={c.href}>{c.title}</Link> : c.title}</li>
        ))}
      </ol>
    </nav>
  );
}

function Neighbour({
  page,
  direction,
  t,
}: {
  page: PageLink | null;
  direction: "previous" | "next";
  t: OkfLabels;
}) {
  if (!page) return <span />;
  const next = direction === "next";
  return (
    <TurnLink
      href={page.href}
      direction={direction}
      className={`okf-neighbour okf-neighbour--${direction}`}
    >
      <span className="okf-neighbour__label">{next ? t.reading.next : t.reading.previous}</span>
      <span className="okf-neighbour__title">{page.title}</span>
    </TurnLink>
  );
}

/** Previous and next page in the order of the outline, with the number of the page. */
export function PageNeighbours({
  navigation,
  t,
}: {
  navigation: Pick<PageNavigation, "previous" | "next" | "position">;
  t: OkfLabels;
}) {
  const { previous, next, position } = navigation;
  if (!previous && !next) return null;
  return (
    <nav aria-label={t.reading.paging} className="okf-neighbours">
      <Neighbour page={previous} direction="previous" t={t} />
      <Neighbour page={next} direction="next" t={t} />
      {position && (
        <p className="okf-neighbours__position">
          {format(t.reading.pageOf, { number: position.number, count: position.count })}
        </p>
      )}
    </nav>
  );
}

/** A page as `RelatedPages` lists it. */
export type RelatedPage = PageLink & {
  description: string | null;
  /** Its file in the bundle where the title alone is ambiguous, else null. */
  path: string | null;
};

/** The pages close in meaning to the one read, for the end of its text. */
export function RelatedPages({ pages, t }: { pages: RelatedPage[]; t: OkfLabels }) {
  if (pages.length === 0) return null;
  return (
    <section aria-labelledby="okf-related-title" className="okf-related">
      <h2 id="okf-related-title" className="okf-related__heading">
        {t.reading.related}
      </h2>
      <ul>
        {pages.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="okf-related__title">
              {p.title}
            </Link>
            {p.path && <p className="okf-related__path">{p.path}</p>}
            {p.description && <p className="okf-related__description">{p.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

type Item = TocEntryView | { title: string; entries: Item[] };

function Entries({ entries }: { entries: Item[] }) {
  return (
    <ul className="okf-toc__list">
      {entries.map((e, i) =>
        "entries" in e ? (
          <li key={i} className="okf-toc__group">
            <span className="okf-toc__group-title">{e.title}</span>
            <Entries entries={e.entries} />
          </li>
        ) : (
          <li key={i} className="okf-toc__entry">
            {e.href ? (
              <Link href={e.href} aria-current={e.active ? "page" : undefined}>
                {e.text}
              </Link>
            ) : (
              <span>{e.text}</span>
            )}
          </li>
        ),
      )}
    </ul>
  );
}

/** The table of contents of a bundle; the current page is marked with `aria-current`. */
export function TableOfContents({ sections, t }: { sections: TocSectionView[]; t: OkfLabels }) {
  if (sections.length === 0) return null;
  return (
    <nav aria-label={t.reading.toc} className="okf-toc">
      {sections.map((s, i) => (
        <div key={i} className="okf-toc__section">
          {s.title && <p className="okf-toc__title">{s.title}</p>}
          <Entries entries={s.entries as Item[]} />
        </div>
      ))}
    </nav>
  );
}
