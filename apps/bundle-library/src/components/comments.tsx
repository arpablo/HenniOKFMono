import type { Locale } from "@okfmono/okf-react/i18n";
import { PageComments, param } from "@okfmono/okf-next/pages";
import { addComment, editComment, removeComment } from "../app/account-actions";
import type { Texts } from "../i18n/en";
import { pageAddress } from "../lib/addresses";

/** The comments below a page of the bundle; `?comment=` carries what went wrong. */
export async function Comments({
  bundle,
  route,
  searchParams,
  locale,
  t,
}: {
  bundle: string;
  route: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  locale: Locale;
  t: Texts;
}) {
  return (
    <PageComments
      bundle={bundle}
      route={route}
      back={pageAddress(bundle, route)}
      notice={param(await searchParams, "comment")}
      actions={{ add: addComment, edit: editComment, remove: removeComment }}
      locale={locale}
      t={t}
    />
  );
}
