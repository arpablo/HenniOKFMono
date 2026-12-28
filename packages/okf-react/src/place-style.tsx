"use client";

import { useLayoutEffect } from "react";
import type { CustomStyle, ShellTexts, ShippedStyle } from "@okfmono/okf-styles/style";
import {
  leavePlace,
  rememberCustom,
  rememberShipped,
  setShellDefaults,
  showStyle,
} from "./style-state";

/**
 * The style variant of a place in the application, such as a folder, while
 * a page of that place shows. The script in the head sets it when the page
 * is loaded; this sets it on the way from page to page, before the browser
 * paints, and gives the general one back on leaving. It shows nothing itself.
 */
export function PlaceStyle({
  id,
  general,
  shipped,
  custom,
  shell,
}: {
  /** The variant of the place. */
  id: string;
  /** The variant that applies to the visitor everywhere else. */
  general: string;
  shipped: readonly ShippedStyle[];
  /** The custom variants among the two. */
  custom: readonly CustomStyle[];
  /** The texts of the shell without a custom variant, in the language of the page. */
  shell: ShellTexts;
}) {
  rememberShipped(shipped);
  rememberCustom(custom);
  const { title, footer } = shell;
  useLayoutEffect(() => {
    setShellDefaults({ title, footer });
    showStyle(id);
    return () => leavePlace(general);
  }, [id, general, title, footer]);
  return null;
}
