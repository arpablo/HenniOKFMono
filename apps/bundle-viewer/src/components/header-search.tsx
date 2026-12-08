"use client";

import { usePathname } from "next/navigation";
import { SearchField } from "@okfmono/okf-react/search-field";
import type { ScopeChoice, ScopeOptions } from "@okfmono/okf-react/search-scope";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";

/**
 * The search in the header, with the choice of folders and bundles to
 * search: on a page of a bundle that bundle is chosen at first, on the page
 * of a folder that folder, elsewhere none, which searches every bundle.
 */
export function HeaderSearch({
  texts,
  options,
  locale,
  t,
}: {
  texts: { title: string; field: string; placeholder: string };
  options: ScopeOptions | null;
  locale: string;
  t: Pick<OkfLabels, "search">;
}) {
  const path = usePathname();
  const at = (prefix: string) => {
    const m = new RegExp(`^/${prefix}/([^/]+)`).exec(path)?.[1];
    return m ? decodeURIComponent(m) : null;
  };
  const bundle = at("bundles");
  const folder = at("folders");
  const initial: ScopeChoice = {
    folders: folder && options?.folders.some((f) => f.id === folder) ? [folder] : [],
    bundles: bundle && options?.bundles.some((b) => b.slug === bundle) ? [bundle] : [],
  };
  return (
    <SearchField
      // Another page starts with its own choice again.
      key={`${bundle ?? ""}/${folder ?? ""}`}
      action="/search"
      suggest="/api/search?suggest=1"
      title={texts.title}
      label={texts.field}
      placeholder={texts.placeholder}
      scope={options ? { options, initial, locale } : null}
      t={t}
    />
  );
}
