import type { Locale } from "@okfmono/okf-react/i18n";
import { PageCommentMode, PageRating } from "@okfmono/okf-next/pages";
import { ratePage } from "../app/account-actions";
import type { Texts } from "../i18n/en";
import { pageAddress } from "../lib/addresses";

/**
 * The stars below a page of the bundle, and the comment mode for an
 * account that may comment: its bar, marks and dialog.
 */
export async function Comments({
  bundle,
  route,
  locale,
  t,
}: {
  bundle: string;
  route: string;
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
      <PageCommentMode bundle={bundle} route={route} locale={locale} t={t} />
    </>
  );
}
