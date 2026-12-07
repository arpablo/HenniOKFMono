import Link from "next/link";
import { type TagCount, type TaggedPage, cloudStep } from "@okfmono/okf-index/tag-model";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { CompactMarkers } from "./markers";

/**
 * The tag cloud and the list of the pages of a tag. The application gives
 * the tags (`tagCloud()` of `@okfmono/okf-index/tags`) and the address of a
 * tag; the font of a tag grows in five steps with the number of its pages.
 */

export function TagCloud({
  tags,
  href,
  t,
}: {
  tags: TagCount[];
  /** The address of the pages of a tag. */
  href: (tag: string) => string;
  t: OkfLabels;
}) {
  if (tags.length === 0) return <p className="okf-tag-cloud__none">{t.tags.none}</p>;
  const counts = tags.map((c) => c.count);
  const smallest = Math.min(...counts);
  const largest = Math.max(...counts);
  return (
    <nav aria-label={t.tags.cloud} className="okf-tag-cloud">
      <ul className="okf-tag-cloud__list">
        {tags.map(({ tag, count }) => {
          const step = cloudStep(count, smallest, largest);
          return (
            <li key={tag}>
              <Link
                href={href(tag)}
                data-step={step}
                className={`okf-tag-cloud__tag okf-tag-cloud__step-${step}`}
              >
                {tag}
                <span className="okf-tag-cloud__count">
                  <span aria-hidden>{count}</span>
                  <span className="sr-only">
                    , {count === 1 ? t.tags.onePage : format(t.tags.pages, { n: count })}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The pages of a tag, each with its bundle, type and markers. */
export function TaggedPages({
  pages,
  tag,
  label,
  t,
}: {
  pages: TaggedPage[];
  tag: string;
  /** The name of the list, if it is not that of the tag, such as for the concepts of a type. */
  label?: string;
  t: OkfLabels;
}) {
  return (
    <ul className="okf-hits" aria-label={label ?? format(t.tags.withTag, { tag })}>
      {pages.map((p) => (
        <li key={`${p.bundle}:${p.pageId}`} className="okf-hit" data-page={p.pageId}>
          <h2 className="okf-hit__title">
            <Link href={p.href}>{p.title}</Link>
          </h2>
          <p className="okf-hit__place">
            {p.bundleTitle}
            {p.type && ` · ${p.type}`}
          </p>
          <CompactMarkers markers={p.markers} t={t} />
          {p.description && <p className="okf-excerpt">{p.description}</p>}
        </li>
      ))}
    </ul>
  );
}
