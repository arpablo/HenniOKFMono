import Link from "next/link";
import type { OkfLabels } from "./labels-en";
import type { PathField } from "@okfmono/okf/resolve";
import type { MediaView } from "./media-view";

/**
 * What the panels of a page need to show resolved path fields: the pages and
 * media of the bundle and the pages of other bundles of the instance.
 */
export type Lookup = {
  /** A page of the bundle by its file: address and title. */
  page: (file: string) => { href: string; title: string } | null;
  media: (file: string) => MediaView | null;
  bundleLink: (bundle: string, path: string, fragment: string | null) => string | null;
};

/**
 * A resolved path field: a
 * page as a link to its address, an asset as a link to the media route if its
 * type is served, else as the path with "file in the bundle"; an `http` or
 * `https` URL as an outside link, another scheme as text; unresolved and
 * external values as text with their state. The raw value is the tooltip.
 */
export function PathFieldView({
  field: f,
  lookup,
  t,
  /** The text of the link instead of the title or the path. */
  label,
}: {
  field: PathField;
  lookup: Lookup;
  t: OkfLabels;
  label?: string;
}) {
  const code = (v: string) => <code className="okf-path">{v}</code>;
  const state = (text: string) => <span className="okf-path-state"> ({text})</span>;
  switch (f.state) {
    case "page": {
      const p = f.file ? lookup.page(f.file) : null;
      return p ? (
        <Link href={p.href} title={f.raw} className="okf-path-field okf-path-field--page">
          {label ?? p.title}
        </Link>
      ) : (
        <span className="okf-path-field">
          {code(f.raw)}
          {state(t.reading.path.unresolved)}
        </span>
      );
    }
    case "asset": {
      const m = f.file ? lookup.media(f.file) : null;
      return m ? (
        <a href={m.href} title={f.raw} className="okf-path-field okf-path-field--file">
          {label ?? code(f.file!)}
        </a>
      ) : (
        <span className="okf-path-field" title={f.raw}>
          {code(f.file ?? f.raw)}
          {state(t.reading.fileInBundle)}
        </span>
      );
    }
    case "url": {
      if (f.bundleLink) {
        const href = lookup.bundleLink(
          f.bundleLink.bundle,
          f.bundleLink.path,
          f.bundleLink.fragment,
        );
        return href ? (
          <Link href={href} className="okf-path-field okf-path-field--page">
            {label ?? f.raw}
          </Link>
        ) : (
          <span className="okf-path-field">
            {code(f.raw)}
            {state(t.reading.path.unresolved)}
          </span>
        );
      }
      if (f.url && (f.scheme === "http" || f.scheme === "https")) {
        return (
          <a
            href={f.url}
            rel="noopener noreferrer"
            className="okf-path-field okf-path-field--external"
          >
            {label ?? f.raw}
          </a>
        );
      }
      return <span className="okf-path-field okf-path-field--text">{code(f.raw)}</span>;
    }
    case "directory":
      return (
        <span className="okf-path-field" title={f.raw}>
          {code(f.file ?? f.raw)}
          {state(t.reading.path.directory)}
        </span>
      );
    case "descriptor":
      return (
        <span className="okf-path-field okf-path-field--scope">
          {t.reading.path.descriptor}: {f.raw}
        </span>
      );
    case "unresolved":
    case "external":
    case "hidden":
      return (
        <span className="okf-path-field okf-path-field--missing">
          {code(f.raw)}
          {state(t.reading.path[f.state])}
        </span>
      );
  }
}
