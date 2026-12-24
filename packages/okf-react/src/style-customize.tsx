"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type { CustomStyle, ShellTexts, ShippedStyle } from "@okfmono/okf-styles/style";
import type { Locale } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { rememberCustom, rememberShipped } from "./style-state";

/**
 * The editor arises only in the browser: it reads the colours of the base
 * from the style sheets, which exist only there. Rendered on the server,
 * `document` would be missing and the page would answer 500.
 */
const StyleEditor = dynamic(() => import("./style-editor").then((m) => m.StyleEditor), {
  ssr: false,
  loading: () => <p role="status" className="okf-muted" data-loading-editor />,
});

/**
 * The editor on its page. The server names the variant that applies for
 * everyone; after saving and on closing the way leads back to the choice.
 */
export function StyleCustomize({
  start,
  own = null,
  shipped,
  custom,
  shell,
  backHref,
  locale,
  t,
}: {
  start: string;
  /** The variant the admin chose for himself; null for none. */
  own?: string | null;
  shipped: readonly ShippedStyle[];
  custom: CustomStyle[];
  shell: ShellTexts;
  /** The page of the choice. */
  backHref: string;
  locale: Locale;
  t: Pick<OkfLabels, "styles">;
}) {
  // On leaving, the editor shows what applies again; for that it must know the custom ones.
  rememberShipped(shipped);
  rememberCustom(custom);
  const router = useRouter();
  const back = () => {
    router.push(backHref);
    router.refresh();
  };
  return (
    <StyleEditor
      start={start}
      own={own}
      custom={custom}
      shell={shell}
      close={back}
      saved={back}
      locale={locale}
      t={t}
    />
  );
}
