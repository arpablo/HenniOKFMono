import type { Locale } from "@okfmono/okf-react/i18n";
import { PageComments, PageRating, param } from "@okfmono/okf-next/pages";
import { addComment, editComment, ratePage, removeComment } from "../app/account-actions";
import type { Texts } from "../i18n/en";
import { pageAddress } from "../lib/addresses";

/**
 * The stars and the comments below a page of the bundle; `?comment=`
 * carries what went wrong with a comment.
 */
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
    <>
      <PageRating
        bundle={bundle}
        route={route}
        back={pageAddress(bundle, route)}
        action={ratePage.bind(null, bundle, route)}
        locale={locale}
        t={t}
      />
      <PageComments
        bundle={bundle}
        route={route}
        back={pageAddress(bundle, route)}
        notice={param(await searchParams, "comment")}
        actions={{ add: addComment, edit: editComment, remove: removeComment }}
        locale={locale}
        t={t}
      />
    </>
  );
}
