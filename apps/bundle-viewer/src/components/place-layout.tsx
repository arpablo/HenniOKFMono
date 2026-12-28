import { currentPersonalStyle } from "@okfmono/okf-next/personal-style";
import { PlaceStyle } from "@okfmono/okf-react/place-style";
import { appliedStyle, customStyles } from "@okfmono/okf-styles/store";
import { shippedStyles } from "@okfmono/okf-styles/style";
import { getTexts } from "../i18n/server";
import { placeLayout } from "../lib/applied-layout";
import { shellDefaults } from "../lib/shell";

/**
 * Keeps the layout of a bundle or a folder while one of its pages shows, also on the way
 * from page to page, where the outermost layout does not render again.
 * Nothing where the general layout applies.
 */
export async function PlaceLayout() {
  const id = await placeLayout();
  if (!id) return null;
  const { locale } = await getTexts();
  const custom = customStyles();
  const general = appliedStyle(custom, await currentPersonalStyle()).id;
  return (
    <PlaceStyle
      id={id}
      general={general}
      shipped={shippedStyles()}
      custom={custom.filter((c) => c.id === id || c.id === general)}
      shell={await shellDefaults(locale)}
    />
  );
}
