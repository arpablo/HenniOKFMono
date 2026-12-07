"use client";

import { usePathname } from "next/navigation";
import { SearchField } from "@okfmono/okf-react/search-field";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";

/**
 * The search in the header. On a page of a bundle it offers to search only
 * that bundle, checked at first; elsewhere it searches every bundle.
 */
export function HeaderSearch({
  texts,
  t,
}: {
  texts: {
    title: string;
    field: string;
    placeholder: string;
    inBundle: string;
    placeholderBundle: string;
  };
  t: Pick<OkfLabels, "search">;
}) {
  const path = usePathname();
  const slug = /^\/bundles\/([^/]+)/.exec(path)?.[1] ?? null;
  return (
    <SearchField
      // A new bundle starts with its scope checked again.
      key={slug ?? ""}
      action="/search"
      suggest="/api/search?suggest=1"
      title={texts.title}
      label={texts.field}
      placeholder={texts.placeholder}
      scope={
        slug
          ? {
              label: texts.inBundle,
              placeholder: texts.placeholderBundle,
              param: "bundle",
              value: decodeURIComponent(slug),
            }
          : null
      }
      t={t}
    />
  );
}
