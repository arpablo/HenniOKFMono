import Link from "next/link";
import { type TagCount, type TaggedPage, cloudStep } from "@okfmono/okf-index/tag-model";
import type { TypeCount } from "@okfmono/okf-index/type-pages";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { TagIcon, TypeIcon } from "./icons";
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
  return (
    <Cloud
      items={tags.map(({ tag, count, definition }) => ({
        name: tag,
        count,
        hint: definition?.description,
        aliases: definition?.aliases,
      }))}
      href={href}
      label={t.tags.cloud}
      none={t.tags.none}
      also={t.tags.also}
      counted={(n) => (n === 1 ? t.tags.onePage : format(t.tags.pages, { n }))}
    />
  );
}

/**
 * The types of the concepts as a cloud, from `typeCounts()` of
 * `@okfmono/okf-index/type-pages`; a type leads to its concepts.
 */
export function TypeCloud({
  types,
  href,
  t,
}: {
  types: TypeCount[];
  /** The address of the concepts of a type. */
  href: (type: string) => string;
  t: OkfLabels;
}) {
  return (
    <Cloud
      items={types.map(({ type, count, definition }) => ({
        name: type,
        count,
        hint: definition?.description,
        aliases: definition?.aliases,
      }))}
      href={href}
      label={t.types.cloud}
      none={t.types.none}
      also={t.tags.also}
      counted={(n) => (n === 1 ? t.types.oneConcept : format(t.types.concepts, { n }))}
    />
  );
}

function Cloud({
  items,
  href,
  label,
  none,
  also,
  counted,
}: {
  /**
   * `hint` says what a name means, shown while the pointer is over it.
   * `aliases` are its other names, shown beside it.
   */
  items: Array<{ name: string; count: number; hint?: string | null; aliases?: string[] }>;
  href: (name: string) => string;
  label: string;
  none: string;
  /** The words around the other names, with `{names}`. */
  also: string;
  counted: (n: number) => string;
}) {
  if (items.length === 0) return <p className="okf-tag-cloud__none">{none}</p>;
  const counts = items.map((c) => c.count);
  const smallest = Math.min(...counts);
  const largest = Math.max(...counts);
  return (
    <nav aria-label={label} className="okf-tag-cloud">
      <ul className="okf-tag-cloud__list">
        {items.map(({ name: tag, count, hint, aliases }) => {
          const step = cloudStep(count, smallest, largest);
          return (
            <li key={tag}>
              <Link
                href={href(tag)}
                title={hint ?? undefined}
                data-step={step}
                className={`okf-tag-cloud__tag okf-tag-cloud__step-${step}`}
              >
                {tag}
                <span className="okf-tag-cloud__count">
                  <span aria-hidden>{count}</span>
                  <span className="sr-only">, {counted(count)}</span>
                </span>
              </Link>
              {aliases && aliases.length > 0 && (
                <span className="okf-tag-cloud__aliases">
                  {" "}
                  {format(also, { names: aliases.join(", ") })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * The pages of a tag, each with its bundle, type and markers. With their
 * addresses the bundle leads to its start page and the type to its concepts.
 */
export function TaggedPages({
  pages,
  tag,
  label,
  bundleHref,
  typeHref,
  t,
}: {
  pages: TaggedPage[];
  tag: string;
  /** The name of the list, if it is not that of the tag, such as for the concepts of a type. */
  label?: string;
  /** The address of a bundle; without it its title is text. */
  bundleHref?: (bundle: string) => string;
  /** The address of the concepts of a type; without it the type is text. */
  typeHref?: (type: string) => string;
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
            {bundleHref ? (
              <Link href={bundleHref(p.bundle)}>{p.bundleTitle}</Link>
            ) : (
              p.bundleTitle
            )}
            {p.type && " · "}
            {p.type && typeHref ? (
              <Link
                href={typeHref(p.type)}
                aria-label={format(t.tags.typeLink, { type: p.type })}
              >
                {p.type}
              </Link>
            ) : (
              p.type
            )}
          </p>
          <CompactMarkers markers={p.markers} t={t} />
          {p.description && <p className="okf-excerpt">{p.description}</p>}
        </li>
      ))}
    </ul>
  );
}

/**
 * The type and the tags of one page as a row of chips, shown under its
 * title: first what the page is, then its tags, each leading to the pages of
 * its tag. Nothing when the page carries neither.
 */
export function PageTags({
  tags,
  href,
  type,
  hint,
  t,
}: {
  tags: string[];
  /** The address of the pages of a tag. */
  href: (tag: string) => string;
  /**
   * What the page is, as the first chip of the row: the type of a concept
   * with the address of the concepts of that type, or the kind of another
   * page without an address.
   */
  type?: { name: string; href?: string } | null;
  /** What a type or tag means, shown while the pointer is over it. */
  hint?: (kind: "type" | "tag", name: string) => string | null | undefined;
  t: OkfLabels;
}) {
  if (tags.length === 0 && !type) return null;
  return (
    <ul className="okf-page-tags" aria-label={type ? t.reading.typeAndTags : t.reading.tags}>
      {type && (
        <li>
          {type.href ? (
            <Link
              href={type.href}
              className="okf-page-tags__type"
              title={hint?.("type", type.name) ?? undefined}
              aria-label={format(t.tags.typeLink, { type: type.name })}
            >
              <TypeIcon />
              {type.name}
            </Link>
          ) : (
            <span className="okf-page-tags__type">{type.name}</span>
          )}
        </li>
      )}
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={href(tag)}
            className="okf-page-tags__tag"
            title={hint?.("tag", tag) ?? undefined}
            aria-label={format(t.tags.link, { tag })}
          >
            <TagIcon />
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
