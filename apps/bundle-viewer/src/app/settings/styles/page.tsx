import type { Metadata } from "next";
import { StylesPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../../i18n/server";
import { placesHaveLayouts } from "../../../lib/applied-layout";
import { ensureInstance } from "../../../lib/instance";
import { shellDefaults } from "../../../lib/shell";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.styles.title);
}

/** The choice of the style variant for everyone; only for the admin. */
export default async function Page() {
  await ensureInstance();
  const { locale, t } = await getTexts();
  return (
    <StylesPage
      shell={await shellDefaults(locale)}
      note={(await placesHaveLayouts()) ? t.styles.placesKeep : null}
      locale={locale}
      t={t}
    />
  );
}
